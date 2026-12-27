import { setupAccess } from './access.js';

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

export function setupPoints(t, { post, save, restore, open, update, accountChanged, recoverLink }) {
  const $ = (id) => document.getElementById(id);
  const checkout = $('checkout');
  const form = $('purchase');
  const cost = Number(form.dataset.cost);
  const credits = Number(form.dataset.credits);
  const cents = Number(form.dataset.price);
  const limit = Number(form.dataset.limit);
  const confirming = $('confirming');
  const feedback = confirming.querySelector('p');
  const pendingKey = 'yayble-points-order';
  const draftKey = 'yayble-verification-draft';
  let account,
    forPublish,
    adding = false,
    revision = 0;
  let points,
    quantity,
    paying = false,
    timer,
    current,
    refreshing;
  const units = (n) => t(n + ' 积分', n + ' pts');
  const price = (n) => t('¥' + (n * cents) / 100, '$' + ((n * cents) / 100).toFixed(2));
  function change(n) {
    quantity = n;
    $('less').disabled = n <= 1;
    $('more').disabled = n >= limit;
    $('quantity').textContent = units(n * credits);
    const cards = Math.floor((n * credits) / cost);
    $('cardCount').textContent = t(
      '可制作 ' + cards + ' 张姓名烟花贺卡',
      'For ' + cards + ' card' + (cards === 1 ? '' : 's'),
    );
    $('payLabel').textContent = t('去支付', 'Pay') + ' · ' + price(n);
  }
  // On mobile the browser can unload the tab while the sender checks
  // their email. Keep one short-lived draft, including local photo bytes.
  function discardDraft() {
    try {
      const key = sessionStorage.getItem(draftKey);
      sessionStorage.removeItem(draftKey);
      if (key?.startsWith('verify:')) drafts((store) => store.delete(key)).catch(() => {});
    } catch {}
  }
  async function saveDraft() {
    if (!$('editor').open) return;
    try {
      const saved = await save();
      if (!checkout.open || $('access').hidden) return;
      const key = 'verify:' + (Date.now() + 600000) + ':' + crypto.randomUUID();
      discardDraft();
      sessionStorage.setItem(draftKey, key);
      await drafts((store) => {
        store.delete(IDBKeyRange.bound('verify:', 'verify:' + Date.now()));
        return store.put({ saved, forPublish }, key);
      });
    } catch {
      // Restricted storage must not prevent access to an existing wallet.
      discardDraft();
    }
  }
  async function resumeDraft(key) {
    const entry = await drafts((store) => store.get(key)).catch(() => null);
    if (!entry || Number(key.split(':')[1]) <= Date.now()) {
      discardDraft();
      if (access.shouldResume() && !document.querySelector('dialog[open]')) topup();
      return;
    }
    if (document.querySelector('dialog[open]') || document.body.classList.contains('playing')) return;
    restore(entry.saved);
    open();
    topup(entry.forPublish);
  }
  checkout.addEventListener('close', discardDraft);
  const access = setupAccess(t, {
    post,
    sent: saveDraft,
    async verified() {
      await refresh(true);
      if (!account) throw new Error('session');
      discardDraft();
      if (await recoverLink(true)) return;
      if (forPublish && points >= cost && $('editor').open) {
        checkout.close();
        open(t('邮箱已验证，余额 ', 'Email verified. Balance ') + units(points));
      }
    },
    loggedOut() {
      revision++;
      refreshing = null;
      apply({ points: null });
      change(quantity);
    },
  });
  $('accessPrice').textContent = t(
    '姓名烟花每张 ' + units(cost) + ' · ' + price(1) + ' 充 ' + units(credits),
    'Name fireworks cost ' + units(cost) + ' per card · ' + price(1) + ' for ' + units(credits),
  );
  function render() {
    if (!checkout.open) return;
    const loading = $('walletLoading'),
      login = $('access');
    const entering = login.hidden && points === null;
    loading.hidden = points !== undefined;
    login.hidden = points !== null;
    form.hidden = !Number.isInteger(points);
    // Recovering an existing balance should lead back to the card, with
    // payment controls available only if the sender chooses to add points.
    const funded = points >= cost && !adding;
    form.querySelector('.topup').hidden = form.querySelector('.fine').hidden = $('payButton').hidden = funded;
    $('addPoints').hidden = !funded;
    $('backEdit').classList.toggle('primary', funded);
    if (!loading.hidden) {
      loading.querySelector('p').textContent = refreshing
        ? t('正在查询积分…', 'Checking your points…')
        : t('未能查询积分，请检查网络后重试。', 'Unable to check points. Try again.');
      loading.querySelector('button').hidden = !!refreshing;
    }
    if (entering) access.show();
  }
  function set(balance) {
    points = balance;
    const text = Number.isInteger(points)
      ? t('余额 ', 'Balance ') + units(points)
      : t('我的积分', 'My points');
    $('wallet').firstChild.nodeValue = text;
    $('currentBalance').textContent = Number.isInteger(points) ? text : '';
    render();
    update();
  }
  function apply(data) {
    if (account && account.id !== data.walletId) {
      adding = false;
      accountChanged();
    }
    account = data.walletId ? { id: data.walletId, email: data.email } : null;
    $('activeEmail').textContent = $('activeEmail').title = account?.email || '';
    if (account) access.reset();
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
            render();
          }
        });
    }
    return refreshing.then(() => points);
  }
  function topup(publish = false) {
    forPublish = publish;
    adding = false;
    change(1);
    const editing = $('editor').open;
    $('backEdit').textContent = editing ? t('返回编辑', 'Edit card') : t('制作贺卡', 'Create a card');
    form.querySelector('.error').textContent = '';
    $('access').hidden = form.hidden = true;
    checkout.showModal();
    refresh();
    render();
  }
  $('walletLoading').querySelector('button').onclick = () => {
    refresh();
    render();
  };
  $('less').onclick = () => change(quantity - 1);
  $('more').onclick = () => change(quantity + 1);
  $('addPoints').onclick = () => {
    adding = true;
    render();
    $('more').focus();
  };
  $('pointsMenu').onclick = $('wallet').onclick = () => topup();
  $('backEdit').onclick = () => {
    checkout.close();
    if (!$('editor').open) open();
  };
  checkout.addEventListener('cancel', (e) => {
    if (paying) e.preventDefault();
  });
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (paying || access.busy || !account || $('payButton').hidden) return;
    const walletId = account.id;
    paying = true;
    checkout.querySelectorAll('button').forEach((b) => (b.disabled = true));
    const message = form.querySelector('.error');
    message.textContent = '';
    $('payLabel').textContent = t('跳转中…', 'Opening…');
    try {
      if (!Number.isInteger(await refresh()) || walletId !== account?.id || $('payButton').hidden)
        throw new Error('balance');
      const draft = await save();
      const order = await post(
        'orders',
        JSON.stringify({
          sku: form.dataset.sku,
          expectedAmount: quantity * cents,
          lang: t('zh', 'en'),
          quantity,
          walletId,
          ref: draft.card.ref,
        }),
      );
      await drafts((store) => store.put(draft, order.orderId));
      sessionStorage.setItem(pendingKey, order.orderId);
      location.assign(order.checkoutUrl);
    } catch (err) {
      paying = false;
      checkout.querySelectorAll('button').forEach((b) => (b.disabled = false));
      change(quantity);
      if (err.status === 401 || err.status === 403 || walletId !== account?.id) {
        await refresh(true);
        message.textContent = t(
          '积分账户已变更，请确认邮箱后再支付。',
          'Your account changed. Check your email before paying.',
        );
        return;
      }
      if (err.status === 409) {
        message.textContent = t(
          '价格已变动，尚未扣款。请刷新页面确认新价格。',
          'The price changed. Refresh to check it. You have not been charged.',
        );
        return;
      }
      message.textContent =
        err.status === 503
          ? t(
              '充值暂未开放，可继续免费制作标准版。',
              'Top-ups are unavailable. You can still send a standard card.',
            )
          : t(
              '未能打开收银台，请检查网络和浏览器存储权限。',
              'Could not open checkout. Check your connection and browser storage.',
            );
    }
  };
  function forget(id) {
    drafts((store) => store.delete(id)).catch(() => {});
    try {
      if (sessionStorage.getItem(pendingKey) === id) sessionStorage.removeItem(pendingKey);
    } catch {}
    history.replaceState(null, '', location.pathname);
  }
  async function check(id, cancelled = false, tries = 0) {
    clearTimeout(timer);
    current = id;
    if (!confirming.open) confirming.showModal();
    $('retry').hidden = true;
    feedback.textContent = t('正在核对积分到账情况…', 'Checking your payment…');
    try {
      const response = await fetch('/api/orders/' + id);
      const order = await response.json();
      if (response.status === 404 && confirming.open && current === id) {
        current = null;
        confirming.close();
        const saved = await drafts((store) => store.get(id)).catch(() => null);
        if (saved) restore(saved);
        forget(id);
        open(
          t(
            '请用充值邮箱验证后查询余额。已付款请勿重复支付。',
            'Verify your checkout email to see the balance. Do not pay again.',
          ),
        );
        return;
      }
      if (!response.ok || order.sku !== form.dataset.sku) throw new Error('order');
      if (!confirming.open || current !== id) return;
      if (order.status !== 'paid' && !cancelled) {
        if (tries < 8) {
          timer = setTimeout(() => check(id, false, tries + 1), 2300);
          return;
        }
        feedback.textContent = t(
          '支付尚未确认，请稍后查询，无需重复付款。',
          'Payment is still pending. Check again later without paying twice.',
        );
        $('retry').hidden = false;
        return;
      }
      const saved = await drafts((store) => store.get(id));
      if (!confirming.open || current !== id) return;
      if (saved) restore(saved);
      current = null;
      confirming.close();
      forget(id);
      open(
        order.status === 'paid'
          ? t('充值成功，已到账 ', 'Added ') + units(order.credits)
          : t('已取消充值，草稿已保留。', 'Checkout cancelled. Your draft is safe.'),
      );
    } catch {
      feedback.textContent = t(
        '暂未查到订单，请稍后重试。',
        'Could not check your order. Try again shortly.',
      );
      $('retry').hidden = false;
    }
  }
  $('retry').onclick = () => check(current);
  confirming.addEventListener('close', async () => {
    clearTimeout(timer);
    // A delayed provider callback must not trap the sender on the status screen.
    const id = current;
    current = null;
    if (!id) return;
    const saved = await drafts((store) => store.get(id)).catch(() => null);
    if (!saved) return;
    restore(saved);
    open(
      t(
        '到账后余额会更新，请勿重复付款。',
        'Your balance will update after confirmation. Please don’t pay again.',
      ),
    );
  });
  function resume() {
    if (location.hash === '#reply') return false;
    const query = new URLSearchParams(location.search);
    let id = query.get('points');
    try {
      id ||= sessionStorage.getItem(pendingKey);
    } catch {}
    if (/^ord_[a-z0-9]{12}$/i.test(id || '')) {
      check(id, query.has('cancel') || !query.has('points'));
      return true;
    }
    try {
      const key = sessionStorage.getItem(draftKey);
      if (key?.startsWith('verify:') && !location.hash) {
        resumeDraft(key);
        return true;
      }
    } catch {}
    if (!location.hash && access.shouldResume()) {
      topup();
      return true;
    }
    return false;
  }
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    if (paying) {
      paying = false;
      checkout.querySelectorAll('button').forEach((b) => (b.disabled = false));
      checkout.close();
      resume();
    } else refresh(true);
  });
  window.addEventListener('focus', () => {
    if (checkout.open && !access.busy && !paying) refresh();
  });
  return {
    cost,
    costLabel: units(cost),
    price: price(1),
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
