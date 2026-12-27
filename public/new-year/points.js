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

export function setupPoints(t, { post, save, restore, open, update }) {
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
  function set(balance) {
    points = balance;
    const text = Number.isInteger(points) ? t('余额 ', 'Balance ') + units(points) : t('积分余额', 'Points');
    $('wallet').firstChild.nodeValue = text;
    $('currentBalance').textContent = Number.isInteger(points) ? text : t('余额暂不可用', 'Unavailable');
    update();
  }
  function refresh() {
    if (!refreshing)
      refreshing = fetch('/api/ny/wallet', { signal: AbortSignal.timeout?.(10000) })
        .then(async (res) => {
          if (!res.ok) throw new Error('balance');
          set((await res.json()).points);
        })
        .catch(() => set(undefined))
        .finally(() => {
          refreshing = null;
        });
    return refreshing.then(() => points);
  }
  function topup() {
    change(1);
    const editing = $('editor').open;
    $('backEdit').textContent = editing ? t('返回编辑', 'Edit card') : t('制作贺卡', 'Create a card');
    if (!Number.isInteger(points)) $('currentBalance').textContent = t('查询余额…', 'Checking…');
    refresh();
    form.querySelector('.error').textContent = '';
    checkout.showModal();
  }
  $('less').onclick = () => change(quantity - 1);
  $('more').onclick = () => change(quantity + 1);
  $('pointsMenu').onclick = $('wallet').onclick = topup;
  $('backEdit').onclick = () => {
    checkout.close();
    if (!$('editor').open) open();
  };
  checkout.addEventListener('cancel', (e) => {
    if (paying) e.preventDefault();
  });
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (paying) return;
    paying = true;
    checkout.querySelectorAll('button').forEach((b) => (b.disabled = true));
    const message = form.querySelector('.error');
    message.textContent = '';
    $('payLabel').textContent = t('跳转中…', 'Opening…');
    try {
      if (!Number.isInteger(await refresh())) throw new Error('balance');
      const draft = await save();
      const order = await post(
        'orders',
        JSON.stringify({
          sku: form.dataset.sku,
          expectedAmount: quantity * cents,
          lang: t('zh', 'en'),
          quantity,
          email: form.elements.email.value,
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
        '查询失败，请用充值时的浏览器重试。',
        'Check again in the browser you used to pay.',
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
    if (!/^ord_[a-z0-9]{12}$/i.test(id || '')) return false;
    check(id, query.has('cancel') || !query.has('points'));
    return true;
  }
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    if (paying) {
      paying = false;
      checkout.querySelectorAll('button').forEach((b) => (b.disabled = false));
      checkout.close();
      resume();
    } else refresh();
  });
  return {
    cost,
    costLabel: units(cost),
    price: price(1),
    refresh,
    topup,
    set,
    resume,
    get points() {
      return points;
    },
    get receipt() {
      return t('已用 ', 'Spent ') + units(cost) + t(' · 余额 ', ' · Balance ') + units(points);
    },
  };
}
