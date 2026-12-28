// Mirror the Worker wallet queries in npm run dev's existing JSON store.
// The production SQL is exercised separately in the SQLite and workerd tests.
export function devPoints(store, save) {
  store.nySpends ||= []; // Legacy device debits, now read-only.
  store.nyWalletSpends ||= [];
  store.nyWallets ||= [];
  store.nyGuestOrders ||= {};
  store.nyCodes ||= [];
  store.nySessions ||= [];

  const orders = () =>
    Object.values(store.orders).filter((o) => o.sku === 'ny_points' && o.status === 'paid');
  const owner = (order) => order.email.trim().toLowerCase();
  function legacyDebit(email) {
    const left = new Map();
    for (const s of store.nySpends) left.set(s.device_id, (left.get(s.device_id) || 0) + s.points);
    const paid = orders().sort(
      (a, b) =>
        (a.paid_at ?? a.created_at) - (b.paid_at ?? b.created_at) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
    );
    let debit = 0;
    for (const purchase of paid) {
      const used = left.get(purchase.device_id) || 0;
      const share = Math.min(used, purchase.credits);
      left.set(purchase.device_id, used - share);
      if (owner(purchase) === email) debit += share;
    }
    return debit;
  }
  function balance(id) {
    const wallet = store.nyWallets.find((w) => w.id === id);

    const paid = orders()
      .filter((o) => store.nyGuestOrders[o.id] ? store.nyGuestOrders[o.id] === id : owner(o) === wallet?.email)
      .reduce((n, o) => n + o.credits, 0);
    return (
      paid -
      (wallet?.legacy_debit || 0) -
      store.nyWalletSpends.filter((s) => s.wallet_id === id).reduce((n, s) => n + s.points, 0)
    );
  }
  const live = (hash, now) => store.nySessions.find((s) => s.token_hash === hash && s.expires_at > now);
  function first(sql, a) {
    if (sql.startsWith('SELECT wallet_id FROM ny_guest_orders')) {
      const wallet_id = store.nyGuestOrders[a[0]];
      return wallet_id ? { wallet_id } : null;
    }
    if (sql.startsWith('SELECT s.wallet_id AS id')) {
      const session = live(a[0], a[1]);
      if (!session) return null;
      const id = session.wallet_id;
      const guest = Object.keys(store.nyGuestOrders).find((order) => store.nyGuestOrders[order] === id);
      return store.nyWallets.find((w) => w.id === id) || { id, guest_email: store.orders[guest]?.email };
    }
    if (sql.startsWith('UPDATE ny_codes SET attempts')) {
      const [verifier, address, id, since] = a;
      const c = store.nyCodes.find(
        (row) => row.id === id && !row.used && row.attempts < 5 && row.created_at > since,
      );
      if (!c) return null;
      c.attempts++;
      c.used = Number(c.verifier === verifier && c.address_hash === address);
      save();
      return { used: c.used };
    }
    if (sql.endsWith('AS points')) return { points: balance(a[0]) };
    if (sql.startsWith('SELECT card_id FROM ny_wallet_spends'))
      return store.nyWalletSpends.find((s) => s.wallet_id === a[0] && s.request_id === a[1]) || null;
  }

  function run(sql, a) {
    if (sql.startsWith('INSERT INTO ny_guest_orders')) {
      const session = live(a[1], a[2]);
      if (!session) return 0;
      store.nyGuestOrders[a[0]] = session.wallet_id;
    } else if (sql.includes('WHERE wallet_id IN (SELECT g.wallet_id')) {
      const guestIds = new Set(Object.entries(store.nyGuestOrders)
        .filter(([id]) => store.orders[id].email === a[0]).map(([, wallet]) => wallet));
      if (sql.startsWith('DELETE FROM ny_sessions')) {
        store.nySessions = store.nySessions.filter((s) => !guestIds.has(s.wallet_id));
      } else if (sql.startsWith('UPDATE ny_wallet_spends')) {
        for (const spend of store.nyWalletSpends) {
          if (!guestIds.has(spend.wallet_id)) continue;
          spend.request_id = spend.wallet_id + ':' + spend.request_id;
          spend.wallet_id = store.nyWallets.find((w) => w.email === a[0]).id;
        }
      } else {
        for (const [order, wallet] of Object.entries(store.nyGuestOrders))
          if (guestIds.has(wallet)) delete store.nyGuestOrders[order];
      }
    } else if (sql.startsWith('DELETE FROM ny_codes WHERE created_at')) {
      store.nyCodes = store.nyCodes.filter((c) => c.created_at > a[0]);
    } else if (sql.startsWith('UPDATE ny_codes SET used')) {
      const previous = store.nyCodes.find((c) => c.id === a[0]);
      if (previous) previous.used = 1;
    } else if (sql.startsWith('DELETE FROM ny_sessions WHERE expires_at')) {
      store.nySessions = store.nySessions.filter((s) => s.expires_at > a[0]);
    } else if (sql.startsWith('DELETE FROM ny_sessions WHERE token_hash')) {
      store.nySessions = store.nySessions.filter((s) => s.token_hash !== a[0]);
    } else if (sql.startsWith('INSERT INTO ny_codes')) {
      const [id, address_hash, ip_hash, verifier, created_at, since] = a;
      const same = store.nyCodes.filter((c) => c.address_hash === address_hash);
      if (
        same.some((c) => !c.used && c.created_at > since) ||
        same.length >= 5 ||
        store.nyCodes.filter((c) => c.ip_hash === ip_hash).length >= 30
      )
        return 0;
      store.nyCodes.push({ id, address_hash, ip_hash, verifier, created_at, attempts: 0, used: 0 });
    } else if (sql.startsWith('INSERT INTO ny_wallets')) {
      const [id, email, created_at] = a;
      if (store.nyWallets.some((w) => w.email === email)) return 0;
      store.nyWallets.push({ id, email, legacy_debit: legacyDebit(email), created_at });
    } else if (sql.startsWith('INSERT INTO ny_sessions') && sql.includes('VALUES')) {
      const [token_hash, wallet_id, expires_at] = a;
      store.nySessions.push({ token_hash, wallet_id, expires_at });
    } else if (sql.startsWith('INSERT INTO ny_sessions')) {
      const [token_hash, expires_at, email] = a;
      const wallet_id = store.nyWallets.find((w) => w.email === email).id;
      store.nySessions.push({ token_hash, wallet_id, expires_at });
    } else if (sql.startsWith('INSERT INTO ny_wallet_spends')) {
      const [wallet_id, request_id, card_id, points, created_at, hash] = a;
      if (
        live(hash, created_at)?.wallet_id !== wallet_id ||
        balance(wallet_id) < points ||
        store.nyWalletSpends.some((s) => s.wallet_id === wallet_id && s.request_id === request_id)
      )
        return 0;
      store.nyWalletSpends.push({ wallet_id, request_id, card_id, points, created_at });
    } else return undefined;
    save();
    return 1;
  }
  return { first, run };
}
