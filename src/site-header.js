const paths = {
  mail: '<rect x="2" y="6" width="20" height="15" rx="2"/><path d="m3 8 9 7 9-7M3 20l6-6m12 6-6-6"/>',
  sound: '<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 8a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/>',
  mute: '<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM16 9l6 6m0-6-6 6"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M3 12h18"/>',
  pen: '<path d="M12 20H4v-7L15 2l7 7L12 20Zm0-15 7 7M4 20l6-6M3 21h17"/><circle cx="11.6" cy="12.3" r="2.4"/>',
  play: '<path d="M6 3.8v16.4a1 1 0 0 0 1.5.84l13-8.2a1 1 0 0 0 0-1.68l-13-8.2A1 1 0 0 0 6 3.8Z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  menu: '<path d="M3 8h18M3 16h18"/>',
  arrow: '<path d="M3 12h17M13 5l7 7-7 7"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  replay: '<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
  image:
    '<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="9.5" r="1.5"/><path d="M2 18l6-5 3 3 5-6 6 7"/>',
  link: '<path d="m10 13 4-4m-6 1-3 3a4 4 0 0 0 6 6l3-3m-4-8 3-3a4 4 0 0 1 6 6l-3 3"/>',
  send: '<path d="m21 3-7 18-4-7-7-4zM10 14 21 3"/>',
  star: '<path d="M12 1c1 8 3 10 11 11-8 1-10 3-11 11C11 15 9 13 1 12 9 11 11 9 12 1Z" fill="currentColor" stroke="none"/>',
  tree: '<path d="m12 2-6 8h3l-5 6h4l-3 4h14l-3-4h4l-5-6h3l-6-8Zm0 18v2"/>',
  spark: '<path d="M4 3l-2 2m9-4v4m7-2 3 3M1 12h4m12 0h5M4 19l3-3m4 1v5m5-6 4 4M8 8l1 1m5 0 1-1"/>',
};
export const icon = (name) =>
  `<svg aria-hidden="true" class="icon i-${name}" viewBox="0 0 24 24">${paths[name]}</svg>`;

export function siteHeader(t, page) {
  const root = t('/zh', '');
  const home = root || '/';
  const pricing = page === 'pricing';
  const christmas = page === 'christmas';
  const card = page === 'recipient';
  const anchor = pricing ? home : '';
  const section = christmas ? '/christmas' : pricing ? '/pricing' : '';
  const alternate = t(section || '/', '/zh' + section);
  const showMotion = !pricing && !christmas;
  const create = t('制作贺卡', 'Create a card');
  return `<header class="site-header">
    <a class="brand" href="${home}"><img src="/favicon.svg" width="38" height="38" alt="">${t('悦笺', 'Yayble')}</a>
    ${
      card
        ? ''
        : `<nav id="nav" aria-label="${t('主导航', 'Main')}">
      <a href="${home}"${pricing || christmas ? '' : ' aria-current="page"'}>${t('新年贺卡', 'New Year')}</a>
      <a href="${root}/christmas"${christmas ? ' aria-current="page"' : ''}>${t('圣诞贺卡', 'Christmas')}</a>
      <a href="${anchor}#how">${t('制作指南', 'How it works')}</a>
      <a id="pointsMenu" href="${root}/pricing"${pricing ? ' aria-current="page"' : ''}>${t('定价', 'Pricing')}</a>
      <a id="history" hidden href="${anchor}#myCards">${t('我的贺卡', 'My cards')}</a>
    </nav>`
    }
    <div class="tools">
      ${!card ? `<a id="language" hreflang="${t('en', 'zh-CN')}" href="${alternate}">${icon('globe')}${t('EN', '中文')}</a>` : ''}
      ${pricing
        ? `<a class="round" href="${home}#write" aria-label="${create}" title="${create}">${icon('pen')}</a>`
        : `<button class="round" id="${christmas ? 'christmasMusic' : 'music'}" aria-label="${t('背景音乐', 'Music')}" aria-pressed="false">${icon('sound')}${icon('mute')}</button>`}
      ${showMotion ? `<button class="round" id="motion" aria-label="${t('暂停动画', 'Pause motion')}" aria-pressed="false">${icon('pause')}${icon('play')}</button>` : ''}
      ${card ? '' : `<button class="round" id="menu" aria-label="${t('菜单', 'Menu')}" aria-controls="nav" aria-expanded="false">${icon('menu')}${icon('close')}</button>`}
      ${pricing || christmas ? '' : `<button class="round" id="exit" hidden aria-label="${t('返回', 'Back')}">${icon('close')}</button>`}
    </div>
  </header>`;
}
