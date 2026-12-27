// The code itself only lives in the input. Remember the address and time
// in this tab so a mobile browser can reload while the sender checks mail.
export function setupAccess(t, { post, sent, verified, loggedOut }) {
  const $ = (id) => document.getElementById(id);
  const form = $('access'),
    email = $('walletEmail'),
    code = $('walletCode');
  const error = form.querySelector('.error'),
    submit = $('sendCode');
  const checkout = $('checkout'),
    resend = $('resend');
  const key = 'yayble-points-verification';
  let pending,
    timer,
    busy = false;

  function remember(data) {
    pending = data;
    try {
      if (data) sessionStorage.setItem(key, JSON.stringify(data));
      else sessionStorage.removeItem(key);
    } catch {}
  }
  function reset() {
    clearTimeout(timer);
    remember(null);
    email.value = code.value = $('sentTo').textContent = error.textContent = '';
  }
  function countdown() {
    clearTimeout(timer);
    if (!pending || !checkout.open || form.hidden) return;
    const seconds = Math.max(0, Math.ceil((pending.retryAt - Date.now()) / 1000));
    resend.disabled = busy || seconds > 0;
    resend.textContent = t('重新发送', 'Resend') + (seconds ? ' (' + seconds + 's)' : '');
    if (seconds) timer = setTimeout(countdown, 1000);
  }
  function step(focus = true) {
    const entering = !!pending;
    $('emailStep').hidden = email.disabled = entering;
    $('codeStep').hidden = $('changeEmail').hidden = code.disabled = !entering;
    $('sentTo').textContent = pending?.email || '';
    submit.textContent = entering ? t('验证邮箱', 'Verify email') : t('发送验证码', 'Send code');
    countdown();
    if (focus && checkout.open && !form.hidden) (entering ? code : email).focus({ preventScroll: true });
  }
  function pendingCode() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      if (saved?.email) pending = saved;
    } catch {}
    if (pending && pending.expiresAt <= Date.now()) reset();
    return pending;
  }
  function show() {
    if (pendingCode() && !pending.resume) {
      remember({ ...pending, resume: true });
      // Reopening from the editor may involve a different draft.
      sent();
    }
    error.textContent = code.value = '';
    step();
  }
  function lock(value) {
    busy = value;
    form.setAttribute('aria-busy', String(value));
    submit.disabled =
      $('changeEmail').disabled =
      resend.disabled =
      $('signOut').disabled =
      checkout.querySelector('.close').disabled =
        value;
    email.readOnly = code.readOnly = value;
    if (!value) countdown();
  }
  async function send() {
    const address = pending?.email || email.value.trim().toLowerCase();
    submit.textContent = t('发送中…', 'Sending…');
    const data = await post('ny/request-code', JSON.stringify({ email: address, lang: t('zh', 'en') }));
    remember({
      email: address,
      retryAt: Date.now() + data.retryAfter * 1000,
      expiresAt: Date.now() + 600000,
      resume: true,
    });
    await sent();
    code.value = '';
  }
  async function authenticate(repeat) {
    if (busy) return;
    error.textContent = '';
    lock(true);
    try {
      if (!pending || repeat) await send();
      else {
        submit.textContent = t('验证中…', 'Verifying…');
        await post('ny/verify', JSON.stringify({ email: pending.email, code: code.value }));
        reset();
        await verified();
      }
    } catch (err) {
      if (err.status === 429)
        error.textContent = t('发送过于频繁，请稍后再试。', 'Too many requests. Please try again later.');
      else if (err.status === 503)
        error.textContent = t(
          '验证码暂时无法发送，请稍后再试。标准贺卡仍可免费制作。',
          'Couldn’t send a code. Try again later or make a free card.',
        );
      else if (err.status === 400 && pending && !repeat) {
        code.value = '';
        error.textContent = t(
          '验证码有误或已过期，请重试或重新发送。',
          'Invalid or expired code. Try again or request a new one.',
        );
      } else if (err.status === 400) error.textContent = t('请检查邮箱地址。', 'Check your email address.');
      else
        error.textContent = t(
          '验证未完成，请检查网络并允许浏览器使用 Cookie。',
          'Couldn’t verify. Check your connection and allow cookies.',
        );
    } finally {
      lock(false);
      step();
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    authenticate(false);
  };
  $('changeEmail').onclick = () => {
    const previous = pending?.email;
    reset();
    email.value = previous || '';
    step();
    email.select();
  };
  code.oninput = () => {
    code.value = code.value.replace(/\D/g, '').slice(0, 6);
    error.textContent = '';
  };
  code.onpaste = (e) => {
    const digits = e.clipboardData?.getData('text').replace(/\D/g, '');
    if (digits?.length === 6) {
      e.preventDefault();
      code.value = digits;
      error.textContent = '';
    }
  };
  resend.onclick = () => authenticate(true);
  $('signOut').onclick = async () => {
    if (busy) return;
    const message = $('purchase').querySelector('.error');
    message.textContent = '';
    lock(true);
    const buttons = [...$('purchase').querySelectorAll('button:enabled')];
    buttons.forEach((b) => (b.disabled = true));
    try {
      await post('ny/logout', '{}');
      reset();
      loggedOut();
    } catch {
      message.textContent = t(
        '未能退出，请检查网络并重试。',
        'Sign-out failed. Check your connection and try again.',
      );
    } finally {
      buttons.forEach((b) => (b.disabled = false));
      lock(false);
    }
  };
  checkout.addEventListener('close', () => {
    clearTimeout(timer);
    if (pending) remember({ ...pending, resume: false });
  });
  checkout.addEventListener('cancel', (e) => {
    if (busy) e.preventDefault();
  });
  return {
    show,
    reset,
    shouldResume: () => pendingCode()?.resume,
    get busy() {
      return busy;
    },
  };
}
