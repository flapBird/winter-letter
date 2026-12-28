// Keep the unpublished letter and photo bytes on this browser while the
// checkout owns the tab. A receipt never contains the recipient's details.
function drafts(action) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('yayble-checkout', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('pending');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('pending', 'readwrite');
      tx.onabort = () => reject(tx.error);
      let op;
      try {
        op = action(tx.objectStore('pending'));
      } catch (err) {
        tx.abort();
        reject(err);
      }
      tx.oncomplete = () => resolve(op.result);
      db.close();
    };
  });
}

export function setupPoints(t, { save, restore, open, update, accountChanged }) {
  const button = document.getElementById('wallet');
  const cost = Number(button.dataset.cost);
  const cents = Number(button.dataset.price);
  const pricing = t('/zh/pricing', '/pricing');
  const units = (n) => t(n + ' 积分', n + ' pts');
  const draftKey = 'yayble-pricing-draft';
  let points, account, refreshing, revision = 0, leaving = false;

  function set(balance) {
    points = balance;
    button.firstChild.nodeValue = Number.isInteger(points)
      ? t('余额 ', 'Balance ') + units(points)
      : t('购买积分', 'Buy points');
    update();
  }

  function apply(data) {
    if (account && account.id !== data.walletId) accountChanged();
    account = data.walletId ? { id: data.walletId, email: data.email } : null;
    set(data.points);
  }

  function refresh(force = false) {
    if (!refreshing || force) {
      const turn = ++revision;
      refreshing = fetch('/api/ny/wallet', { signal: AbortSignal.timeout?.(10000) })
        .then(async (res) => {
          if (!res.ok) throw new Error('balance');
          const data = await res.json();
          if (turn === revision) apply(data);
        })
        .catch(() => {
          if (turn === revision) set(undefined);
        })
        .finally(() => {
          if (turn === revision) {
            refreshing = null;
          }
        });
    }
    return refreshing.then(() => points);
  }
  async function topup() {
    if (!document.getElementById('editor').open) return location.assign(pricing);
    if (leaving) return;
    leaving = true;
    try {
      const saved = await save();
      const key = 'pricing:' + Date.now() + ':' + crypto.randomUUID();
      const previous = sessionStorage.getItem(draftKey);
      await drafts((store) => {
        if (previous) store.delete(previous);
        store.delete(IDBKeyRange.bound('pricing:', 'pricing:' + (Date.now() - 86400000)));
        return store.put(saved, key);
      });
      sessionStorage.setItem(draftKey, key);
      sessionStorage.setItem('yayble-draft-ref', JSON.stringify(saved.card.ref || null));
      location.assign(pricing + '?from=new-year');
    } catch {
      leaving = false;
      document.getElementById('notice').textContent = t(
        '无法暂存草稿。请在新标签页打开定价页购买积分，再回到这里。',
        'Could not save the draft. Open Pricing in a new tab to buy points, then return here.',
      );
    }
  }
  button.onclick = topup;

  async function restoreDraft(key) {
    const entry = await drafts((store) => store.get(key)).catch(() => null);
    if (entry) {
      restore(entry);
      drafts((store) => store.delete(key)).catch(() => {});
    }
    open(entry ? t('草稿已恢复，确认生成链接后才扣积分。', 'Draft restored. Confirm your link to spend points.')
      : t('未找到本地草稿，请查看积分余额。', 'No local draft found. Check your balance.'));
  }
  function resume() {
    // Keep links issued by the previous checkout working during the transition.
    const old = new URLSearchParams(location.search).get('points');
    if (location.hash !== '#resume' && !/^ord_[a-z0-9]{12}$/i.test(old || '')) return false;
    history.replaceState(null, '', location.pathname);
    let key = old;
    try {
      key ||= sessionStorage.getItem(draftKey);
      sessionStorage.removeItem(draftKey);
      sessionStorage.removeItem('yayble-draft-ref');
      sessionStorage.removeItem('yayble-points-order');
    } catch {}
    if (key) restoreDraft(key);
    else open();
    return true;
  }
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      leaving = false;
      refresh(true);
    }
  });
  return {
    cost,
    costLabel: units(cost),
    price: t('¥' + (cents / 100).toFixed(2), '$' + (cents / 100).toFixed(2)),
    refresh,
    topup,
    set,
    apply,
    resume,
    get id() {
      return account?.id;
    },
    get email() {
      return account?.email;
    },
    get points() {
      return points;
    },
    get receipt() {
      return t('已用 ', 'Spent ') + units(cost) + t(' · 余额 ', ' · Balance ') + units(points);
    },
  };
}
