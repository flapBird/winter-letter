export const historyKey = 'winter-letter-my-cards';

export function loadCards() {
  try {
    const entries = JSON.parse(localStorage.getItem(historyKey) || '[]');
    return entries.filter((item) => /^[a-z0-9_-]{4,24}$/i.test(item?.id || '')).slice(0, 8);
  } catch {
    return [];
  }
}

export function setupHeader() {
  const $ = (id) => document.getElementById(id);
  const menu = $('menu');
  menu.onclick = (e) => {
    const expanded = menu.getAttribute('aria-expanded') === 'false';
    menu.setAttribute('aria-expanded', String(expanded));
    if (expanded && e.detail === 0) $('nav').querySelector('a').focus();
  };
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) menu.setAttribute('aria-expanded', 'false');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true' || document.querySelector('dialog[open]')) return;
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  });
  const updateHeader = () => document.body.classList.toggle('scrolled', scrollY > 30);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}
