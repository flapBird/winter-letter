import { setupHeader, loadCards } from './site-header.js';
import { setupAccess } from './new-year/access.js';

const $ = (id) => document.getElementById(id);
const zh = document.documentElement.lang.startsWith('zh');
const t = (cn, en) => zh ? cn : en;
const form = $('purchase');
const presets = form.querySelectorAll('[data-units]');
const email = $('receiptEmail');
const message = form.querySelector('.error');
const status = $('paymentStatus');
const page = new URL(location.href);
const params = page.searchParams;
const payLabel = $('payButton').querySelector('span');
const credits = Number(form.dataset.credits);
const cents = Number(form.dataset.price);
const packUnits = Array.from(presets, button => Number(button.dataset.units));
const units = (n) => n + t(' 积分', ' points');
let wallet, quantity = packUnits[0], paying = false, checking = false, revision = 0;
let source = params.get('from');
const orderId = params.get('points');
try {
  if (orderId) source = sessionStorage.getItem('yayble-source-' + orderId);
} catch {}
const editing = source === 'new-year';
const christmas = source === 'christmas';
const back = $('backEdit');

// A background editor may not receive a focus event when the checkout tab closes.
// Send only a notification. Each tab reads its own authenticated balance.
function notifyEditors() {
  if (!('BroadcastChannel' in window)) return;
  const payments = new BroadcastChannel('yayble-points');
  payments.postMessage('refresh');
  payments.close();
}

async function post(path, body) {
  const res = await fetch('/api/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw Object.assign(new Error(path), { status: res.status });
  return res.json();
}

function render() {
  const locked = paying || checking || !wallet;
  email.readOnly = paying || checking || !!wallet?.walletId;
  for (const button of presets) {
    button.disabled = locked;
    button.setAttribute('aria-pressed', String(quantity === Number(button.dataset.units)));
  }
  $('payButton').disabled = locked;
  $('recover').disabled = $('signOut').disabled = paying || checking;
  const amount = cents * quantity / 100;
  payLabel.textContent = paying ? t('跳转中…', 'Opening…')
    : t('支付 ¥', 'Pay $') + amount.toFixed(2);
}

async function refresh(initial = false) {
  const turn = ++revision;
  try {
    const response = await fetch('/api/ny/wallet', { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('wallet');
    const data = await response.json();
    if (turn !== revision) return;
    if (data.walletId || wallet?.walletId) email.value = data.email || '';
    wallet = data;
    $('signOut').hidden = !data.walletId;
    $('currentBalance').textContent = t('余额 ', 'Balance ') + units(data.points || 0);
    if (initial && christmas) {
      const shortfall = Number(form.dataset.premium) - (data.points || 0);
      quantity = packUnits.find(count => count * credits >= shortfall) ?? packUnits[0];
    }
    if (!checking) $('retry').hidden = true;
  } catch {
    if (turn !== revision) return;
    wallet = null;
    $('currentBalance').textContent = t('余额查询失败', 'Balance unavailable');
    $('retry').hidden = false;
  }
  render();
}

const dialog = $('checkout');
let access;

async function submit(event) {
  event.preventDefault();
  if (!wallet || paying || checking || access.busy) return;
  const walletId = wallet.walletId;
  const address = email.value.trim();
  paying = true;
  message.textContent = '';
  render();
  try {
    await refresh();
    if (!wallet || walletId !== wallet.walletId) throw Object.assign(new Error('wallet'), { status: 403 });
    let ref;
    try {
      if (editing) ref = JSON.parse(sessionStorage.getItem('yayble-draft-ref'));
    } catch {}
    const order = await post('orders', JSON.stringify({
      sku: form.dataset.sku, quantity, lang: t('zh', 'en'), expectedAmount: cents * quantity,
      email: address, walletId, ref,
    }));
    // Confirm this browser retained its new session before it can pay.
    if (!walletId) {
      const receipt = await fetch('/api/orders/' + order.orderId, { signal: AbortSignal.timeout(10000) });
      if (!receipt.ok) throw Object.assign(new Error('session'), { status: 401 });
    }
    try {
      if (source) sessionStorage.setItem('yayble-source-' + order.orderId, source);
    } catch {}
    location.assign(order.checkoutUrl);
  } catch (err) {
    paying = false;
    await refresh();
    message.textContent = ({
      400: t('请检查收据邮箱。', 'Check your receipt email.'),
      401: t('请允许浏览器使用 Cookie 后重试，尚未扣款。', 'Allow cookies and try again. You have not been charged.'),
      403: t('积分账户已变更，请重新确认。', 'Your points account changed. Please review it.'),
      409: t('价格已变动，请刷新页面。', 'The price changed. Refresh the page.'),
      503: t('充值暂未开放，仍可免费制作标准贺卡。', 'Top-ups are unavailable. Standard cards are still free.'),
    })[err.status] || t('未能打开收银台，请重试。', 'Could not open checkout. Try again.');
  }
}

async function checkOrder() {
  if (checking) return;
  checking = true;
  $('retry').hidden = true;
  status.textContent = t('正在核对付款…', 'Checking payment…');
  render();
  try {
    for (let i = 0; i < 10; i++) {
      const res = await fetch('/api/orders/' + orderId, { signal: AbortSignal.timeout(10000) });
      if (res.status === 404) {
        status.textContent = t('请用收据邮箱找回积分，已付款请勿重复支付。', 'Recover points with your receipt email. Please don’t pay twice.');
        break;
      }
      if (!res.ok) throw new Error('order');
      const order = await res.json();
      if (order.sku !== form.dataset.sku) throw new Error('sku');
      if (order.status === 'paid' || params.has('cancel')) {
        const paid = order.status === 'paid';
        if (paid) notifyEditors();
        status.textContent = paid ? t('已到账 ', 'Added ') + units(order.credits)
          : t('已取消付款。', 'Checkout cancelled.');
        await refresh();
        try { sessionStorage.removeItem('yayble-source-' + orderId); } catch {}
        history.replaceState(null, '', location.pathname);
        if (editing) location.replace(back.href);
        if (christmas && paid) status.textContent += t('，请返回原标签页继续编辑。', '. Return to your original tab to continue editing.');
        break;
      }
      if (i === 9) throw new Error('pending');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    checking = false;
    $('retry').hidden = !!wallet;
    render();
  } catch {
    status.textContent = t('支付尚未确认，请稍后查询，无需重复付款。', 'Payment is pending. Check again later without paying twice.');
    $('retry').hidden = false;
    // Keep checkout disabled while this order is unresolved.
  }
}

async function start() {
  setupHeader();
  $('history').hidden = !loadCards().length;
  if (editing || christmas) {
    $('language').search = '?from=' + source;
    back.hidden = false;
    if (matchMedia('(max-width:875px)').matches) $('plan-points').scrollIntoView();
    back.href = editing ? t('/zh#resume', '/#resume') : t('/zh?theme=christmas', '/?theme=christmas');
    if (christmas) back.onclick = (event) => {
      event.preventDefault();
      notifyEditors();
      window.close();
      status.textContent = t('请返回原标签页继续编辑。', 'Switch back to your original tab to continue editing.');
    };
  }

  access = setupAccess(t, {
    post,
    async verified() {
      dialog.close();
      notifyEditors();
      await refresh();
      status.textContent = t('已验证邮箱，请查看余额。', 'Email verified. Check your balance above.');
    },
    loggedOut() {
      notifyEditors();
      email.value = '';
      status.textContent = '';
      refresh();
    },
  });
  function recover() {
    dialog.showModal();
    $('walletEmail').value = email.value;
    access.show();
  }
  $('recover').onclick = recover;
  dialog.querySelector('.close').onclick = () => dialog.close();
  for (const button of presets) {
    button.onclick = () => {
      quantity = Number(button.dataset.units);
      render();
    };
  }
  form.onsubmit = submit;
  $('retry').onclick = () => {
    if (!checking) return refresh();
    checking = false;
    checkOrder();
  };
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      paying = false;
      refresh();
    }
  });
  window.addEventListener('focus', () => {
    if (!paying && !checking && !dialog.open && !access.busy) refresh();
  });
  await refresh(true);
  if (/^ord_[a-z0-9]{12}$/i.test(orderId || '')) checkOrder();
  else if (access.shouldResume()) recover();
}

// A cached stepper page can load this script without any pack buttons.
// Bypass that cached URL once, keeping the payment return and draft parameters.
const positive = n => Number.isSafeInteger(n) && n > 0;
const validPrices = packUnits.length > 0 && positive(credits) && positive(cents) &&
  packUnits.every(n => positive(n) && positive(n * cents));
if (!payLabel || !validPrices) {
  form.addEventListener('submit', event => event.preventDefault());
  for (const control of form.elements) control.disabled = true;
  $('payButton').textContent = t('暂时无法支付', 'Checkout unavailable');
  $('currentBalance').textContent = t('余额暂不可用', 'Balance unavailable');
  $('recover').disabled = true;
  status.textContent = t('未能加载积分包，请刷新页面。', 'Could not load points packs. Please reload this page.');
  if (!params.has('_refreshPricing')) {
    params.set('_refreshPricing', '1');
    location.replace(page.href);
  } else {
    $('retry').hidden = false;
    $('retry').textContent = t('刷新定价页', 'Reload pricing');
    $('retry').onclick = () => location.reload();
  }
} else {
  if (params.has('_refreshPricing')) {
    params.delete('_refreshPricing');
    history.replaceState(null, '', page.href);
  }
  await start();
}
