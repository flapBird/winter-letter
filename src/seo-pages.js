/**
 * 《悦笺 · Yayble》全站 SEO 引擎
 * - 首页（/ 英文、/zh 中文）按语言输出纯英文或纯中文 TDK、Canonical、Hreflang 与 WebApplication JSON-LD（/en 统一 301 到 /）
 * - 4 个高转化中英文 SEO 专题内页（SSR 秒开 + FAQPage / BreadcrumbList 结构化数据 + 一键直达 3D 制卡抽屉）
 * - 动态生成 /sitemap.xml 与 /robots.txt（自动适配任意绑定的自定义域名）
 */

import { pointTerms } from './new-year-offer.js';

function socialImageTags(origin, isZh, newYear = false) {
  if (newYear) {
    const url = esc(`${origin}/new-year/share${isZh ? '-zh' : ''}.jpg`);
    const alt = isZh ? '雪山湖畔的 2027 烫金烟花贺卡' : 'A gold 2027 fireworks card above a snowy mountain lake';
    return `<meta property="og:image" content="${url}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${alt}" />
    <meta name="twitter:image" content="${url}" />
    <meta name="twitter:image:alt" content="${alt}" />`;
  }
  const url = esc(`${origin}/img/how-step3-${isZh ? 'zh' : 'en'}.webp`);
  return `<meta property="og:image" content="${url}" />
    <meta property="og:image:width" content="900" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:image" content="${url}" />`;
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function safeLdJson(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

// 全站访问统计：GA4（gtag.js，衡量 ID G-2M11Z5YRWH）+ pvuv.ai。
// 圣诞应用（public/index.html）内联同一段代码。元旦页、专题页与信息页从常量注入。
export const ANALYTICS_HEAD_HTML = `  <script async src="https://www.googletagmanager.com/gtag/js?id=G-2M11Z5YRWH"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-2M11Z5YRWH');
  </script>
  <script defer src="https://www.pvuv.ai/f.js" data-site="uPQbiQb9" data-api="https://in.pvuv.ai"></script>`;

export const SEO_PAGES = {
  '/3d-christmas-card': {
    lang: 'en',
    altPath: '/zh/3d-christmas-card',
    title: 'Interactive 3D Christmas Card Online with Music & Photos | Yayble',
    description:
      'Create and send an interactive 3D Christmas card as a shareable link. Recipients open a gilt greeting card to grow a 3D tree with Polaroid photos, soothing carols & your personal letter.',
    badge: '3D DIGITAL GREETING CARD · NO APP REQUIRED',
    h1: 'Interactive 3D Christmas Card You Can Send as a Link',
    lead: 'Skip postage delays and flat static ecards. Turn your photos, personal letter, and holiday melody into a gold-foil greeting card that unfolds into a glowing Christmas tree right in any browser.',
    primaryCta: { label: '✨ Create Your 3D Christmas Card', href: '/?mode=gift&openStudio=1&tab=cover' },
    secondaryCta: { label: '👁️ Preview the 3D Card', href: '/' },
    highlights: [
      {
        icon: '🎴',
        title: 'Gold-Foil Greeting Card Unfolding',
        desc: 'Your recipient taps a folded cardstock greeting card embossed with their name. Golden light streams from the fold and grows an 8-tier 3D pine tree.',
      },
      {
        icon: '🎵',
        title: '3 Soothing Holiday Melodies',
        desc: 'Pick Crystal Music Box Jingle Bells, Starlight Harp Silent Night, or Warm Carillon—locked in for your recipient when they open the card.',
      },
      {
        icon: '📷',
        title: 'Hanging Polaroid Photo Tree',
        desc: 'Upload 3–12 personal or family photos. Each image is framed as a vintage Polaroid with handwritten captions swaying on the pine branches.',
      },
      {
        icon: '💌',
        title: 'Personal Wax-Seal Letter',
        desc: 'Add a heartfelt letter that appears as a sealed parchment note—plus a one-tap reply button so the recipient can send a card right back.',
      },
    ],
    stepsTitle: 'How to Make & Send a 3D Christmas Card in 60 Seconds',
    steps: [
      { n: '01', title: 'Write a Wish, Pick Music & Palette', desc: 'Open the 3-step studio: add To/From names, type a headline wish, choose one of 4 winter palettes and 3 gentle Christmas tracks.' },
      { n: '02', title: 'Hang Photos & Add a Letter', desc: 'Optionally upload favorite 2026 photos onto the 3D branches and attach a wax-seal letter—everything else works with beautiful defaults.' },
      { n: '03', title: 'Send One Private Short Link', desc: 'Generate a clean /c/ short link for iMessage, WhatsApp, SMS, or save a 9:16 QR Story poster. Recipients open a pure, edit-free card view.' },
    ],
    compareTitle: 'Digital 3D Greeting Card vs. Paper Pop-Up & Static E-Cards',
    compareHeaders: ['Feature', 'Yayble (3D Web)', 'Physical Pop-Up Card', 'Static Image E-Card'],
    compareRows: [
      ['Instant Delivery (Last-Minute Ready)', 'Instant link via iMessage / WhatsApp', '3–7 days mail + cutoff dates', 'Instant'],
      ['Interactive 360° 3D Tree & Snow', 'Full WebGL 3D + 2D smooth fallback', 'Paper fold only', 'No'],
      ['Built-in Music Box & Soundscapes', '3 soothing Christmas classics', 'Rare / battery dies', 'No'],
      ['Personal Photos & Letter', 'Up to 12 Polaroids + wax-seal letter', 'Manual print & glue', 'Limited'],
      ['Recipient App / Sign-Up Needed', 'Zero login, opens in any browser', 'N/A', 'Often requires account'],
    ],
    faqs: [
      {
        q: 'Do my friends or family need to download an app to open my 3D Christmas card?',
        a: 'No. Every Yayble runs directly inside Safari, Chrome, Edge, WeChat, and WhatsApp in-app browsers with zero app install or account sign-up.',
      },
      {
        q: 'Will the recipient see editing buttons or change my chosen music?',
        a: 'No. Your shared /c/ recipient link opens a pure, distraction-free greeting card view. All studio editors, theme switchers, and track controls are automatically hidden so they experience the exact card you crafted.',
      },
      {
        q: 'Can I send this as a last-minute digital Christmas gift on Dec 24 or Dec 25?',
        a: 'Yes! Because there is no printing or postal shipping, you can personalize a photo tree and add a letter in under two minutes—even on Christmas morning.',
      },
      {
        q: 'Does it work on older smartphones without strong GPU support?',
        a: 'Yes. The engine automatically detects device performance and includes a hand-painted 2D Canvas fallback renderer so every Polaroid, snowfall and firework effect stays smooth.',
      },
    ],
  },

  '/online-christmas-tree': {
    lang: 'en',
    altPath: '/zh/christmas-tree-album',
    title: 'Online Photo Christmas Tree — Hang Polaroids on a 3D Tree Free | Yayble',
    description:
      'Turn your couple, family or friend photos into a glowing online Christmas tree. Upload 3–12 pictures, add a melody and send one link—no app, no sign-up.',
    badge: 'PHOTO MEMORY TREE · 360° VIEW',
    h1: 'Online Photo Christmas Tree You Can Share With One Link',
    lead: 'Instead of a plain photo collage, hang your favorite memories as vintage Polaroids on a snow-dusted 3D pine tree. Rotate it 360°, tap any photo to zoom in, and send it to the people who matter.',
    primaryCta: { label: '📷 Create My Photo Christmas Tree', href: '/?mode=gift&openStudio=1&tab=photos' },
    secondaryCta: { label: '📖 See the Full 3D Card', href: '/3d-christmas-card' },
    highlights: [
      {
        icon: '📷',
        title: 'Hang 3–12 Real Photos',
        desc: 'Every upload is framed as a vintage Polaroid with a handwritten caption and gently sways on the pine branches.',
      },
      {
        icon: '🔄',
        title: 'True 360° Rotation & Zoom',
        desc: 'Drag to orbit the tree, pinch or scroll to zoom, and tap any Polaroid to open it full-screen for a closer look.',
      },
      {
        icon: '🖋️',
        title: 'Handwritten Captions',
        desc: 'Give each memory its own short caption—from "First Snowfall" to "Lantern Cabin"—so every branch tells a story.',
      },
      {
        icon: '🖼️',
        title: 'Short Link + 9:16 Poster',
        desc: 'Send a private /c/ link or export a 1080×1920 QR Story poster for Instagram, WhatsApp Status or Xiaohongshu.',
      },
    ],
    stepsTitle: 'How to Build Your Photo Christmas Tree in 3 Steps',
    steps: [
      { n: '01', title: 'Open the 3-Step Studio', desc: 'Tap "Create My Card" on the homepage, write a short wish and fill in who the card is for.' },
      { n: '02', title: 'Upload Your Photos', desc: 'Pick 3–12 pictures from your phone or computer. They are compressed automatically for fast loading on any device.' },
      { n: '03', title: 'Pick Music & Share', desc: 'Choose a holiday melody, seal the card and share the link or QR poster. Your tree lights up with fireworks on open.' },
    ],
    compareTitle: 'Yayble Photo Tree vs. Photo Collage Apps & Printed Albums',
    compareHeaders: ['Capability', 'Yayble (Online 3D Tree)', 'Photo Collage Apps', 'Printed Photo Album'],
    compareRows: [
      ['Add Photos in Seconds', 'Upload 3–12 photos in browser', 'Export & re-import', 'Days to print'],
      ['3D Rotation & Fireworks', '360° WebGL tree + celebration FX', 'Flat 2D grid', 'Static pages'],
      ['Built-in Holiday Music', '3 soothing Christmas classics', 'Add-on / silent', 'None'],
      ['Share via Link or QR Poster', 'Private /c/ link + 9:16 PNG', 'Watermarked export', 'Ship physically'],
      ['Cost', 'Free', 'Subscription', 'Print + shipping'],
    ],
    faqs: [
      {
        q: 'How many photos can I hang on the tree?',
        a: 'You can upload 3–12 photos. Each one is automatically compressed to a lightweight WebP file so the tree loads quickly for the recipient.',
      },
      {
        q: 'Can the recipient zoom in on each photo?',
        a: 'Yes. Tapping a Polaroid opens it full-screen with left/right navigation, and the caption can be edited before you seal the card.',
      },
      {
        q: 'Do I need to upload photos to use the site?',
        a: 'No. If you skip uploading, the tree uses 12 hand-painted winter illustrations—so you can still send a complete card in under a minute.',
      },
      {
        q: 'Can I send the photo tree to a group chat?',
        a: 'Yes. The private /c/ link works in WhatsApp, WeChat, iMessage and group chats, and the 9:16 poster includes a scannable QR code for social posts.',
      },
    ],
  },

  '/zh/3d-christmas-card': {
    lang: 'zh',
    altPath: '/3d-christmas-card',
    title: '3D 圣诞电子贺卡在线定制｜烫金贺卡开箱 + 配乐照片长信 | 悦笺',
    description:
      '在线定制 3D 圣诞电子贺卡：打开烫金贺卡长出挂满拍立得合照的 3D 圣诞树，内置 3 首圣诞配乐、火漆长信与专属收礼短链，免注册免下载。',
    badge: '3D 电子贺卡 · 免注册免下载',
    h1: '在线定制一张会打开的 3D 圣诞电子贺卡',
    lead: '不用等快递，也不用发一张静态图片。选一首圣诞配乐、挂上几张合照、写一句祝福，30 秒生成一条专属收礼短链；对方点开烫金贺卡，就会看到金尘升空、圣诞树生长与漫天烟花。',
    primaryCta: { label: '✨ 立即定制我的 3D 贺卡', href: '/zh?mode=gift&openStudio=1&tab=cover' },
    secondaryCta: { label: '👁️ 先看看收礼效果', href: '/zh' },
    highlights: [
      {
        icon: '🎴',
        title: '烫金贺卡开箱',
        desc: '输入收件人昵称实时烫金压印，对折卡纸贺卡打开瞬间金尘升空，长出一棵 8 层 3D 圣诞树。',
      },
      {
        icon: '🎵',
        title: '3 首圣诞名曲',
        desc: '内置《铃儿响叮当》水晶八音盒、《平安夜》星空竖琴与《圣诞颂歌》暖冬钟琴，打开贺卡自动响起。',
      },
      {
        icon: '📷',
        title: '拍立得记忆树',
        desc: '上传 3～12 张真实照片，自动装裱成复古拍立得挂在松枝上，可 360° 旋转放大细看。',
      },
      {
        icon: '💌',
        title: '火漆长信与回赠',
        desc: '附一封火漆封印的手写长信；收礼人读完还能一键回赠一张同款贺卡，把心意接着传下去。',
      },
    ],
    stepsTitle: '3 步做好一张 3D 圣诞电子贺卡',
    steps: [
      { n: '01', title: '写下祝福与署名', desc: '点「立即定制我的贺卡」，填好收件人和署名，选一句主祝福语，其余都可以直接用默认。' },
      { n: '02', title: '挂上照片、选配乐', desc: '可选上传 3～12 张合照并给每张写一句手写配文，再挑一首圣诞配乐与圣诞树配色。' },
      { n: '03', title: '生成专属收礼短链', desc: '点「生成收礼链接」封存云端，得到 /c/ 短链与 9:16 扫码海报，发给微信好友即可。' },
    ],
    compareTitle: '3D 互动电子贺卡 vs 纸质立体卡 & 静态图片贺卡',
    compareHeaders: ['对比项', '悦笺（3D 网页）', '纸质立体卡', '静态图片贺卡'],
    compareRows: [
      ['送达速度', '生成短链即刻发送', '需 3～7 天邮寄', '即时'],
      ['360° 可旋转 3D 圣诞树', 'WebGL 3D + 2D 平滑降级', '仅纸质翻折', '不支持'],
      ['内置圣诞配乐', '3 首治愈名曲自动响起', '需另配音乐', '不支持'],
      ['合照与手写长信', '最多 12 张拍立得 + 长信', '需手动冲印粘贴', '容量有限'],
      ['对方是否需要注册', '零登录，浏览器直接打开', '不适用', '常需注册'],
    ],
    faqs: [
      {
        q: '收礼人需要下载 App 或注册吗？',
        a: '不需要。贺卡在 Safari、Chrome、微信、QQ 等内置浏览器里直接打开，点开链接就能看到完整 3D 效果。',
      },
      {
        q: '对方会看到我的编辑按钮或改掉我选的配乐吗？',
        a: '不会。你分享的 /c/ 收礼链接是纯净模式，所有制卡抽屉、切歌与配色按钮都会自动隐藏，自动播放你选好的音乐。',
      },
      {
        q: '平安夜或圣诞节当天临时想做来得及吗？',
        a: '完全来得及。不用印刷和邮寄，1 分钟写好祝福、挂上照片、选好配乐就能生成链接，当天发也很有仪式感。',
      },
      {
        q: '旧手机或性能一般的设备能打开吗？',
        a: '可以。引擎会自动检测性能，必要时切换到 2D Canvas 兼容渲染，拍立得、飘雪与烟花依旧流畅。',
      },
    ],
  },

  '/zh/christmas-tree-album': {
    lang: 'zh',
    altPath: '/online-christmas-tree',
    title: '3D 圣诞树照片相册｜把合照挂上圣诞树，360° 旋转欣赏 | 悦笺',
    description:
      '把情侣、家人、朋友的合照变成挂满松枝的 3D 拍立得圣诞树：上传 3～12 张照片、写手写配文、配一首圣诞名曲，生成一条可旋转的专属收礼链接。',
    badge: '照片记忆树 · 360° 可旋转',
    h1: '把合照挂上圣诞树，做成一本会发光的 3D 照片相册',
    lead: '不用再拼九宫格。上传 3～12 张合照，每张都会装裱成复古拍立得，带一句手写配文轻轻摇晃在雪松枝头；对方打开链接就能 360° 旋转、点开放大细看。',
    primaryCta: { label: '📷 制作我的照片圣诞树', href: '/zh?mode=gift&openStudio=1&tab=photos' },
    secondaryCta: { label: '📖 了解完整 3D 贺卡玩法', href: '/zh/3d-christmas-card' },
    highlights: [
      {
        icon: '📷',
        title: '上传 3～12 张合照',
        desc: '支持一次多选，自动压缩为轻量 WebP，对方打开秒加载，不占内存。',
      },
      {
        icon: '🔄',
        title: '360° 旋转与放大',
        desc: '拖动旋转圣诞树，双指或滚轮缩放，点任意拍立得全屏细看每一张回忆。',
      },
      {
        icon: '🖋️',
        title: '手写配文',
        desc: '给每张照片写一句专属配文，从「初雪那天」到「灯火小屋」，让每根松枝都有故事。',
      },
      {
        icon: '🖼️',
        title: '短链与 9:16 海报',
        desc: '生成 /c/ 收礼短链，或导出带二维码的 1080×1920 纪念海报发朋友圈、小红书。',
      },
    ],
    stepsTitle: '3 步做一棵挂满合照的 3D 圣诞树',
    steps: [
      { n: '01', title: '打开极简制卡台', desc: '在首页点「立即定制我的贺卡」，写下收件人与一句主祝福语。' },
      { n: '02', title: '上传照片并写配文', desc: '在「挂上照片」里一次选中 3～12 张合照，展开配文列表给每张照片写一句手写字。' },
      { n: '03', title: '选配乐并生成链接', desc: '挑一首圣诞名曲与配色，点「生成收礼链接」，对方打开就能看到长满拍立得的圣诞树。' },
    ],
    compareTitle: '悦笺照片树 vs 拼图 App & 纸质相册',
    compareHeaders: ['对比项', '悦笺（在线 3D 照片树）', '拼图 / 相册 App', '纸质相册'],
    compareRows: [
      ['导入照片速度', '浏览器一次多选 3～12 张', '需导出再导入', '需冲印'],
      ['3D 旋转与烟花', '360° WebGL + 庆典礼花', '平面九宫格', '静态纸页'],
      ['内置圣诞配乐', '3 首治愈名曲', '多为静音或另配', '无'],
      ['分享方式', '专属 /c/ 短链 + 9:16 扫码海报', '带水印导出', '实物寄送'],
      ['费用', '免费', '订阅制', '印刷 + 邮费'],
    ],
    faqs: [
      {
        q: '最多可以挂多少张照片？',
        a: '建议上传 3～12 张，最多支持 16 张。每张都会自动压缩为轻量 WebP 并存入云端，保证对方打开时秒加载。',
      },
      {
        q: '不传照片可以制作吗？',
        a: '可以。不传照片时圣诞树会使用 12 张手绘冬日插画，同样能在一分钟内生成完整贺卡。',
      },
      {
        q: '收礼人可以放大看每一张照片吗？',
        a: '可以。点击任意拍立得即可全屏查看，并左右滑动切换；封存前你还可以在抽屉里修改每张照片的手写配文。',
      },
      {
        q: '可以发到微信群或朋友圈吗？',
        a: '可以。专属 /c/ 链接在微信、WhatsApp、iMessage 里都能直接打开；朋友圈无法直发外链时，发 9:16 扫码海报即可扫码直达。',
      },
    ],
  },
};

// 首页 TDK 保持「品牌 + 通用 3D 电子贺卡」的长期定位（不把首页锁死在圣诞），
// 圣诞/新年等季节性大词由 /3d-christmas-card、/online-christmas-tree 等专题页承接；
// 描述严格控制在 160 字符内（EN）/ 80 字内（ZH），避免搜索结果被截断。
export const HOME_SEO = {
  en: {
    langAttr: 'en',
    title: 'Yayble — Online 3D Greeting Cards with Music & Photos',
    description:
      'Send a New Year fireworks show or a 3D Christmas tree. Add photos, music and a personal note, then share your greeting card with one link. No account needed.',
    ogTitle: '✨ Yayble — 3D Greeting Cards with Music & Photos',
    ogDesc:
      'Send a sky full of fireworks for New Year or light up a 3D Christmas tree with photos and a letter.',
  },
  zh: {
    langAttr: 'zh-CN',
    title: '悦笺 Yayble｜3D 互动电子贺卡：音乐、照片与手写长信',
    description:
      '在线制作元旦烟花贺卡或 3D 圣诞照片树。写下祝福，附上照片与长信，生成专属链接，和朋友一起倒数迎新年。免费免注册。',
    ogTitle: '✨ 悦笺 · 3D 互动电子贺卡',
    ogDesc: '寄一场跨年烟花，或点亮一棵 3D 圣诞照片树。用音乐、照片和一封信，送出你的祝福。',
  },
};

/**
 * 为首页（/ 英文、/zh 中文）构建干净的纯语言 TDK + Canonical + Hreflang + WebApplication JSON-LD
 */
export function buildHomeSeoHead(origin, lang, canonicalPath = '/', newYearFaq = null) {
  const meta = HOME_SEO[lang === 'zh' ? 'zh' : 'en'];
  const canonicalUrl = `${origin}${canonicalPath}`;
  const webAppLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: lang === 'zh' ? '悦笺 · 3D 互动电子贺卡' : 'Yayble — 3D Greeting Cards with Music & Photos',
    url: canonicalUrl,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Web Browser (iOS, Android, Desktop)',
    inLanguage: lang === 'zh' ? 'zh-CN' : 'en',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: lang === 'zh' ? 'CNY' : 'USD',
    },
    description: meta.description,
  };

  const faqItems = lang === 'zh'
    ? [
        ['真的免费吗？需要注册登录吗？', '免费定制、免费生成收礼短链，不需要注册登录，也不用下载 App；手机和电脑浏览器都能直接打开。'],
        ['收礼人需要登录才能看吗？', '不需要。点开你发的短链就是纯净收礼页：没有编辑按钮，自动播放你选的配乐，轻点贺卡就会点亮圣诞树。'],
        ['照片和祝福语会公开吗？', '不会。照片和祝福只保存在你生成的贺卡链接里，只有拿到链接的人才能看到；不生成链接就不会上传云端。'],
        ['可以放几张照片？不放照片可以吗？', '最多 12 张，上传时自动压缩为清晰的 WebP 并同步云端。不放照片也可以，会使用 12 张冬日手绘插画。'],
        ['收礼人可以回赠吗？', '可以。Ta 看完后点「制作同款送朋友」或长信里的「回赠一封给 Ta」，会自动填好你的名字，30 秒就能寄回一张。'],
      ]
    : [
        ['Is it really free? Do I need an account?', 'Creating a card and generating a gift link are free. No sign-up, no login and no app — it works in any phone or desktop browser.'],
        ['Does the recipient need to log in?', 'No. Your short link opens a pure recipient page with no editing controls, plays your chosen melody and lights the tree when they tap the card.'],
        ['Are my photos and words public?', 'No. Photos and greetings live only in the card link you generate — only someone with the link can see them. Nothing is uploaded to the cloud until you seal the card.'],
        ['Can the recipient send a card back?', 'Yes. After opening, they can tap “Create Yours Free” or “Reply with a Card” in the letter — your name is pre-filled and their reply is ready in 30 seconds.'],
      ];
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: (newYearFaq || faqItems).map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  return `<!-- __CF_SEO_HEAD_START__ -->
    <title>${esc(meta.title)}</title>
    <meta name="description" content="${esc(meta.description)}" />
    <link rel="canonical" href="${esc(canonicalUrl)}" />
    <link rel="alternate" hreflang="en" href="${esc(origin)}/" />
    <link rel="alternate" hreflang="zh-CN" href="${esc(origin)}/zh" />
    <link rel="alternate" hreflang="x-default" href="${esc(origin)}/" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${esc(canonicalUrl)}" />
    <meta property="og:title" content="${esc(meta.ogTitle)}" />
    <meta property="og:description" content="${esc(meta.ogDesc)}" />
    ${socialImageTags(origin, lang === 'zh', !!newYearFaq)}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(meta.ogTitle)}" />
    <meta name="twitter:description" content="${esc(meta.ogDesc)}" />
    <script type="application/ld+json">${safeLdJson(webAppLd)}</script>
    <script type="application/ld+json">${safeLdJson(faqLd)}</script>
    <!-- __CF_SEO_HEAD_END__ -->`;
}

/**
 * 为私人收礼短链 (/c/:id) 构建专属动态 OG 预览标签 + 强制 noindex 保护用户隐私
 */
export function buildRecipientSeoHead(origin, cardId, cardData) {
  const isEn = cardData?.l === 'en';
  const newYear = cardData?.occasion === 'ny2027';
  const from = cardData?.f || (isEn ? 'Someone Special' : '好友');
  const to = cardData?.t || (isEn ? 'You' : '你');
  // Keep the New Year wish a surprise until the fireworks reveal it.
  const headline = newYear
    ? (isEn ? 'A sky full of fireworks to welcome 2027.' : '一起倒数，点亮 2027 年的第一场烟花。')
    : cardData?.h || (isEn
        ? 'Tap to open the gilt 3D greeting card, listen to holiday music & light up the tree.'
        : '轻点打开烫金贺卡，聆听专属治愈配乐并点亮圣诞树。');

  const title = newYear
    ? (isEn ? `${from} sent ${to} a New Year card · Yayble` : `${from} 给 ${to} 的新年烟花贺卡 · 悦笺`)
    : isEn
      ? `✨ ${from} sent ${to} a 3D Yayble Card`
      : `✨ ${from} 寄给 ${to} 一封 3D《悦笺》`;
  const pageUrl = `${origin}/c/${cardId}`;

  return `<!-- __CF_SEO_HEAD_START__ -->
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(headline)}" />
    <meta name="robots" content="noindex, nofollow" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${esc(pageUrl)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(headline)}" />
    ${socialImageTags(origin, !isEn, newYear)}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(headline)}" />
    <!-- __CF_SEO_HEAD_END__ -->`;
}

/**
 * 渲染高定冬日风格的 SSR SEO 专题落地内页（零前端 JS 阻塞，Google/百度秒抓取）
 */
export function renderSeoLandingPage(pathname, origin) {
  const page = SEO_PAGES[pathname];
  if (!page) return null;

  const isEn = page.lang === 'en';
  const homeHref = isEn ? '/' : '/zh';
  const canonicalUrl = `${origin}${pathname}`;
  const altUrl = `${origin}${page.altPath}`;
  const relatedPaths = Object.keys(SEO_PAGES).filter((p) => p !== pathname && SEO_PAGES[p].lang === page.lang);

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: page.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const breadLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: isEn ? 'Yayble' : '悦笺首页', item: `${origin}${homeHref}` },
      { '@type': 'ListItem', position: 2, name: page.h1, item: canonicalUrl },
    ],
  };

  const highlightsHtml = page.highlights
    .map(
      (h) => `
      <article class="card">
        <div class="card-icon" aria-hidden="true">${h.icon}</div>
        <h3>${esc(h.title)}</h3>
        <p>${esc(h.desc)}</p>
      </article>`,
    )
    .join('');

  const stepsHtml = page.steps
    .map(
      (s) => `
      <div class="step">
        <span class="step-num">${esc(s.n)}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.desc)}</p>
      </div>`,
    )
    .join('');

  const tableHeadHtml = page.compareHeaders.map((h) => `<th>${esc(h)}</th>`).join('');
  const tableRowsHtml = page.compareRows
    .map((row) => `<tr>${row.map((cell, i) => (i === 0 ? `<td><strong>${esc(cell)}</strong></td>` : `<td>${esc(cell)}</td>`)).join('')}</tr>`)
    .join('');

  const faqsHtml = page.faqs
    .map(
      (f, idx) => `
      <details class="faq" ${idx === 0 ? 'open' : ''}>
        <summary>${esc(f.q)}</summary>
        <p>${esc(f.a)}</p>
      </details>`,
    )
    .join('');

  const relatedHtml = relatedPaths
    .map((rp) => {
      const target = SEO_PAGES[rp];
      return `
      <a class="rel-card" href="${rp}">
        <span class="rel-badge">${esc(target.badge.split('·')[0].trim())}</span>
        <strong>${esc(target.h1)}</strong>
        <span class="rel-arrow">${isEn ? 'Explore Guide →' : '查看专题 →'}</span>
      </a>`;
    })
    .join('');

  return `<!doctype html>
<html lang="${isEn ? 'en' : 'zh-CN'}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
  <meta name="theme-color" content="#0a1824" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
${ANALYTICS_HEAD_HTML}
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="${isEn ? 'en' : 'zh-CN'}" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="${isEn ? 'zh-CN' : 'en'}" href="${esc(altUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(isEn ? canonicalUrl : altUrl)}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(page.title)}" />
  <meta property="og:description" content="${esc(page.description)}" />
  ${socialImageTags(origin, !isEn)}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(page.title)}" />
  <meta name="twitter:description" content="${esc(page.description)}" />
  <script type="application/ld+json">${safeLdJson(faqLd)}</script>
  <script type="application/ld+json">${safeLdJson(breadLd)}</script>
  <style>
    :root {
      color-scheme: dark;
      --bg: #081523;
      --bg2: #11263b;
      --ink: #f8f2e5;
      --muted: #b7c5c9;
      --gold: #e8c68b;
      --accent: #873748;
      --panel: rgba(15, 31, 44, 0.78);
      --line: rgba(232, 198, 139, 0.24);
      --serif: Georgia, 'Songti SC', 'STSong', 'Noto Serif CJK SC', serif;
      --sans: 'PingFang SC', 'Microsoft YaHei', system-ui, -apple-system, sans-serif;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      color: var(--ink);
      font-family: var(--sans);
      background:
        radial-gradient(ellipse 90% 50% at 50% -10%, rgba(71, 184, 156, 0.16), transparent 65%),
        radial-gradient(ellipse 70% 45% at 85% 15%, rgba(232, 198, 139, 0.12), transparent 60%),
        linear-gradient(180deg, #081523 0%, #0e2236 52%, #07111c 100%);
      line-height: 1.7;
    }
    a { color: inherit; text-decoration: none; }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      background: rgba(8, 21, 35, 0.84);
      border-bottom: 1px solid rgba(232, 198, 139, 0.18);
    }
    .topbar-inner {
      max-width: 1080px;
      margin: 0 auto;
      padding: 13px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font: 600 18px/1 var(--serif);
      color: var(--gold);
      letter-spacing: 0.06em;
    }
    .brand-seal {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: block;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
    }
    .nav-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 11px 22px;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 600;
      transition: transform 0.2s, filter 0.2s, border-color 0.2s;
    }
    .btn:hover { transform: translateY(-1px); filter: brightness(1.1); }
    .btn-primary {
      background: linear-gradient(135deg, #963b4e, #712638);
      border: 1px solid rgba(232, 198, 139, 0.65);
      color: #fff8ea;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
    }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--line);
      color: var(--ink);
    }
    .btn-sm { padding: 7px 14px; font-size: 12.5px; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 0 20px; }
    .hero {
      text-align: center;
      padding: 64px 0 46px;
    }
    .badge {
      display: inline-block;
      padding: 5px 14px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.1em;
      color: var(--gold);
      background: rgba(232, 198, 139, 0.12);
      border: 1px solid rgba(232, 198, 139, 0.38);
      margin-bottom: 18px;
    }
    h1 {
      margin: 0 auto 18px;
      max-width: 820px;
      font: 600 clamp(28px, 4.4vw, 46px)/1.22 var(--serif);
      color: #fff8ea;
      letter-spacing: 0.01em;
    }
    .lead {
      max-width: 720px;
      margin: 0 auto 28px;
      font-size: clamp(15px, 1.5vw, 17.5px);
      color: var(--muted);
    }
    .hero-cta {
      display: flex;
      justify-content: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    section { padding: 34px 0; }
    h2 {
      font: 600 clamp(22px, 2.8vw, 30px)/1.3 var(--serif);
      color: var(--gold);
      margin: 0 0 20px;
      text-align: center;
    }
    .grid-4 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(225px, 1fr));
      gap: 16px;
    }
    .card {
      padding: 22px 20px;
      border-radius: 18px;
      background: var(--panel);
      border: 1px solid var(--line);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.24);
    }
    .card-icon { font-size: 26px; margin-bottom: 10px; }
    .card h3 { margin: 0 0 8px; font: 600 16.5px/1.35 var(--serif); color: #fff6e5; }
    .card p { margin: 0; font-size: 13.5px; color: var(--muted); }
    .steps {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 16px;
    }
    .step {
      padding: 22px 20px;
      border-radius: 18px;
      background: linear-gradient(160deg, rgba(232, 198, 139, 0.08), rgba(12, 27, 40, 0.72));
      border: 1px solid var(--line);
    }
    .step-num {
      display: inline-block;
      font: 700 13px/1 Georgia, serif;
      color: var(--gold);
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid rgba(232, 198, 139, 0.45);
      margin-bottom: 10px;
    }
    .step h3 { margin: 0 0 6px; font-size: 16px; color: #fff6e5; }
    .step p { margin: 0; font-size: 13.5px; color: var(--muted); }
    .table-wrap {
      overflow-x: auto;
      border-radius: 18px;
      border: 1px solid var(--line);
      background: var(--panel);
    }
    table { width: 100%; border-collapse: collapse; min-width: 560px; font-size: 13.5px; }
    th, td { padding: 13px 16px; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.08); }
    th { color: var(--gold); font-weight: 600; background: rgba(232, 198, 139, 0.08); }
    tr:last-child td { border-bottom: 0; }
    td:nth-child(2) { color: #fff6e5; }
    .faq-list { display: flex; flex-direction: column; gap: 10px; max-width: 820px; margin: 0 auto; }
    .faq {
      border-radius: 14px;
      border: 1px solid var(--line);
      background: var(--panel);
      padding: 14px 18px;
    }
    .faq summary {
      cursor: pointer;
      font-weight: 600;
      font-size: 15px;
      color: #fff6e5;
      list-style: none;
    }
    .faq summary::after { content: '＋'; float: right; color: var(--gold); }
    .faq[open] summary::after { content: '－'; }
    .faq p { margin: 10px 0 0; font-size: 14px; color: var(--muted); }
    .rel-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 14px;
    }
    .rel-card {
      padding: 18px;
      border-radius: 16px;
      background: rgba(15, 31, 44, 0.68);
      border: 1px solid var(--line);
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: border-color 0.2s, transform 0.2s;
    }
    .rel-card:hover { border-color: var(--gold); transform: translateY(-2px); }
    .rel-badge { font-size: 11px; color: var(--gold); letter-spacing: 0.06em; }
    .rel-card strong { font: 600 15px/1.4 var(--serif); color: #fff7e8; }
    .rel-arrow { font-size: 12.5px; color: var(--gold); margin-top: auto; }
    .cta-banner {
      margin: 26px 0 42px;
      padding: 34px 24px;
      border-radius: 22px;
      text-align: center;
      background: linear-gradient(135deg, rgba(135, 55, 72, 0.42), rgba(16, 36, 56, 0.9));
      border: 1px solid rgba(232, 198, 139, 0.45);
    }
    .cta-banner h2 { margin-bottom: 10px; }
    .cta-banner p { margin: 0 auto 20px; max-width: 600px; color: #e4ded1; font-size: 14.5px; }
    footer {
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      padding: 26px 20px 38px;
      text-align: center;
      font-size: 12.5px;
      color: var(--muted);
    }
    .foot-links {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 10px 18px;
      margin-bottom: 12px;
    }
    .foot-links a:hover { color: var(--gold); }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="${homeHref}">
        <img class="brand-seal" src="/favicon.svg" alt="" width="34" height="34" />
        <span>${isEn ? 'Yayble' : '悦笺'}</span>
      </a>
      <nav class="nav-actions" aria-label="Primary">
        <a class="btn btn-secondary btn-sm" href="${isEn ? '/pricing' : '/zh/pricing'}">${isEn ? 'Pricing' : '定价'}</a>
        <a class="btn btn-secondary btn-sm" href="${page.altPath}">${isEn ? '中文版' : 'English'}</a>
        <a class="btn btn-primary btn-sm" href="${page.primaryCta.href}">${isEn ? 'Open 3D Studio' : '进入 3D 制卡台'}</a>
      </nav>
    </div>
  </header>

  <main class="wrap">
    <section class="hero">
      <div class="badge">${esc(page.badge)}</div>
      <h1>${esc(page.h1)}</h1>
      <p class="lead">${esc(page.lead)}</p>
      <div class="hero-cta">
        <a class="btn btn-primary" href="${page.primaryCta.href}">${esc(page.primaryCta.label)}</a>
        <a class="btn btn-secondary" href="${page.secondaryCta.href}">${esc(page.secondaryCta.label)}</a>
      </div>
    </section>

    <section>
      <div class="grid-4">${highlightsHtml}</div>
    </section>

    <section>
      <h2>${esc(page.stepsTitle)}</h2>
      <div class="steps">${stepsHtml}</div>
    </section>

    <section>
      <h2>${esc(page.compareTitle)}</h2>
      <div class="table-wrap">
        <table>
          <thead><tr>${tableHeadHtml}</tr></thead>
          <tbody>${tableRowsHtml}</tbody>
        </table>
      </div>
    </section>

    <section>
      <h2>${isEn ? 'Frequently Asked Questions' : '常见问题解答'}</h2>
      <div class="faq-list">${faqsHtml}</div>
    </section>

    <section>
      <h2>${isEn ? 'More 3D Holiday Guides & Templates' : '更多 3D 冬日专题与玩法'}</h2>
      <div class="rel-grid">${relatedHtml}</div>
    </section>

    <div class="cta-banner">
      <h2>${isEn ? 'Ready to Light Up Someone’s Holiday?' : '现在就为重要的人点亮一棵 3D 圣诞树'}</h2>
      <p>${isEn ? 'No download, no sign-up. Personalize your gilt 3D greeting card with music, Polaroids & a letter in 60 seconds.' : '无需下载、无需注册。1 分钟选好配乐、挂满合照并生成纯净收礼短链，让今年圣诞节更有温度。'}</p>
      <a class="btn btn-primary" href="${page.primaryCta.href}">${esc(page.primaryCta.label)}</a>
    </div>
  </main>

  <footer>
    <div class="foot-links">
      <a href="${homeHref}">${isEn ? 'Home' : '首页'}</a>
      <a href="${isEn ? '/3d-christmas-card' : '/zh/3d-christmas-card'}">${isEn ? '3D Christmas Card' : '3D 圣诞电子贺卡'}</a>
      <a href="${isEn ? '/online-christmas-tree' : '/zh/christmas-tree-album'}">${isEn ? 'Online Photo Christmas Tree' : '圣诞树照片相册'}</a>
    </div>
    <div class="foot-links">
      <a href="${isEn ? '/pricing' : '/zh/pricing'}">${isEn ? 'Pricing' : '定价'}</a>
      <a href="${isEn ? '/terms' : '/zh/terms'}">${isEn ? 'Terms of Service' : '服务条款'}</a>
      <a href="${isEn ? '/privacy' : '/zh/privacy'}">${isEn ? 'Privacy Policy' : '隐私政策'}</a>
      <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>
    </div>
    <div>© 2026 ${isEn ? 'Yayble · Interactive 3D Holiday Keepsakes' : '悦笺 · 3D 互动圣诞贺卡'} · ${isEn ? 'Payments by Waffo Pancake (Merchant of Record)' : '支付由 Waffo Pancake（Merchant of Record）处理'}</div>
  </footer>
</body>
</html>`;
}

// ─────────────────────────────────────────────────────────────
// 公开信息页：定价 / 服务条款 / 隐私政策
// Waffo 店铺审核（KYB）要求：免登录可见的独立定价页（方案名、价格、计费周期、是否自动续费、包含功能）、
// 完整的服务条款与隐私政策、页脚可点的法务链接与客服邮箱（support@yayble.com）。
// ─────────────────────────────────────────────────────────────
export const SUPPORT_EMAIL = 'support@yayble.com';

const INFO_PATHS = {
  pricing: { en: '/pricing', zh: '/zh/pricing' },
  terms: { en: '/terms', zh: '/zh/terms' },
  privacy: { en: '/privacy', zh: '/zh/privacy' },
};

const PRICING_COPY = {
  zh: {
    title: '定价｜免费做 3D 贺卡，精致版单张 ¥19.9 起，一次性付费不续费 | 悦笺 Yayble',
    description:
      '悦笺免费制作并发送 3D 互动贺卡；精致版单张解锁 ¥19.9（$2.99）、亲友包 5 张 ¥79（$11.99）、节日包 10 张 ¥119（$17.99），均为一次性付费、不自动续费，额度不过期。',
    badge: '定价 · 一次性付费 · 不自动续费',
    h1: '免费做贺卡，精致版按张解锁',
    lead: '元旦烟花和经典圣诞照片树均可免费分享，能写一封信、放 3 张照片。' + pointTerms.zh + '元旦积分绑定验证过的邮箱，可跨设备使用，与圣诞额度分开，不自动续费。精致版仅限圣诞照片树，可用 4 套主题，放最多 12 张照片，并去除品牌角标。',
    currencyNote: '价格以人民币（CNY）或美元（USD）结算，结算页会按适用规则计算并显示税费。',
    plans: [
      {
        id: 'free',
        name: '免费版',
        badge: '',
        price: '¥0',
        alt: 'Free · $0',
        cycle: '永久免费 · 无需绑卡',
        desc: '经典圣诞照片树，免费制作与分享。',
        features: [
          '经典红绿金主题',
          '每张贺卡最多发布 3 张照片',
          '全部 3 首圣诞配乐',
          '火漆长信与一键回赠',
          '专属 /c/ 收礼短链与 9:16 扫码海报',
          '收礼页底部显示「用 悦笺 制作」品牌角标',
        ],
        cta: '制作免费圣诞贺卡',
        href: '/zh?mode=gift&openStudio=1&tab=cover',
      },
      {
        id: 'single',
        name: '单张解锁 · 精致版',
        badge: '',
        price: '¥19.9',
        alt: '或 $2.99',
        cycle: '一次性付费 · 不自动续费',
        desc: '只解锁当前这 1 张贺卡，适合偶尔做一张。',
        features: [
          '1 次精致版解锁额度',
          '解锁全部 4 套主题：经典红绿金 / 冰雪蓝银 / 粉金梦幻 / 极光流金',
          '每张贺卡最多发布 12 张照片',
          '收礼页自动去掉品牌角标',
          '同一张卡改文案、换配乐重发不重复扣额度',
          '额度不过期',
        ],
        cta: '先做贺卡，发布时解锁',
        href: '/zh?mode=gift&openStudio=1&tab=cover',
      },
      {
        id: 'pack5',
        name: '亲友包 · 5 张',
        badge: '人气之选',
        price: '¥79',
        alt: '或 $11.99 · 约 ¥15.8/张',
        cycle: '一次性付费 · 不自动续费',
        desc: '5 次精致版解锁，送伴侣、家人和好朋友刚刚好。',
        features: [
          '5 次精致版解锁额度',
          '全部 4 套主题与最多 12 张照片',
          '收礼页自动去掉品牌角标',
          '同一张卡改文案、换配乐重发不重复扣额度',
          '额度不过期',
          '约 ¥15.8 / 张，比单张购买省约 21%',
        ],
        cta: '先做贺卡，发布时解锁',
        href: '/zh?mode=gift&openStudio=1&tab=cover',
      },
      {
        id: 'pack10',
        name: '节日包 · 10 张',
        badge: '最超值',
        price: '¥119',
        alt: '或 $17.99 · 约 ¥11.9/张',
        cycle: '一次性付费 · 不自动续费',
        desc: '10 次精致版解锁，送完整个节日季。',
        features: [
          '10 次精致版解锁额度',
          '全部 4 套主题与最多 12 张照片',
          '收礼页自动去掉品牌角标',
          '同一张卡改文案、换配乐重发不重复扣额度',
          '额度不过期，可留到情人节、母亲节、生日继续用',
          '约 ¥11.9 / 张，比单张购买省约 40%',
        ],
        cta: '先做贺卡，发布时解锁',
        href: '/zh?mode=gift&openStudio=1&tab=cover',
        featured: true,
      },
    ],
    compareTitle: '免费版 vs 精致版',
    compareHeaders: ['项目', '免费版', '精致版（消耗 1 次额度）'],
    compareRows: [
      ['价格', '¥0 永久免费', '单张 ¥19.9 · 亲友包 ¥79 · 节日包 ¥119（一次性付费，不自动续费）'],
      ['主题', '经典红绿金', '全部 4 套：经典红绿金、冰雪蓝银、粉金梦幻、极光流金'],
      ['照片', '每张贺卡最多发布 3 张', '每张贺卡最多发布 12 张'],
      ['配乐 / 长信 / 回赠', '全部可用', '全部可用'],
      ['收礼页品牌角标', '显示', '自动去掉'],
      ['同一张卡改文案重发', '—', '主题与照片不变时不重复扣额度'],
      ['额度有效期', '—', '不过期'],
    ],
    payTitle: '支付与退款',
    payCards: [
      {
        h: '谁在处理支付',
        p: '支付由 Waffo Pancake 作为 Merchant of Record（记录商户 / 法定销售方）安全处理，支持银行卡、Apple Pay、Google Pay；人民币订单支持微信支付与支付宝。我们不接触也不存储你的完整卡号。',
      },
      {
        h: '收据与找回',
        p: '元旦积分存入充值前验证的邮箱。圣诞贺卡下单时填写收据邮箱，如需协助找回圣诞额度，请联系 support@yayble.com。',
      },
      {
        h: '退款政策',
        p: '未使用的额度自购买起 7 天内可申请全额退款；已消耗的额度或已生成的精致版贺卡不支持退款；重复扣款或计费错误全额退回。详见《服务条款》第 6 条。',
      },
    ],
    faqTitle: '定价常见问题',
    faqs: [
      ['精致版和免费版有什么区别？', '免费版可用经典红绿金主题、每张卡最多发布 3 张照片、全部 3 首配乐与火漆长信，收礼页底部带「用 悦笺 制作」角标；精致版解锁全部 4 套主题、最多 12 张照片，并自动去掉角标。'],
      ['1 次「额度」能解锁什么？', '1 次额度解锁 1 张精致版贺卡，在你点击「生成收礼链接」封存时扣 1 次。同一张卡改文案、换配乐重新发布，只要主题与照片没变，不重复扣额度。'],
      ['是订阅吗？会自动续费吗？', '不是订阅。单张解锁、亲友包和节日包都是一次性付费，不会自动续费，也不会产生任何周期性扣款。'],
      ['买多了用不完会过期吗？', '不会。额度不过期，可以留到情人节、母亲节、生日等下一次节日继续使用。'],
      ['需要注册登录吗？换手机了怎么办？', '免费功能无需登录。换设备或清除 Cookie 后，在元旦首页点「积分」，用原充值邮箱接收验证码，即可找回余额。圣诞额度仍由浏览器识别，可凭收据邮箱联系客服。'],
      ['可以退款吗？', '未使用的额度自购买起 7 天内可申请全额退款；已消耗的额度或已生成的精致版贺卡不支持退款；重复扣款或计费错误会全额退回。请用收据邮箱发邮件至 support@yayble.com，附上订单号。'],
      ['支持哪些支付方式？', '美元（USD）订单支持银行卡、Apple Pay、Google Pay（也可使用微信支付 / 支付宝）；人民币（CNY）订单仅支持微信支付与支付宝。支付均由 Waffo Pancake 处理。'],
      ['价格包含税费吗？', '页面价格为未税价；结算页会根据适用规则计算并显示税费，最终支付金额以收银台显示为准。'],
    ],
    ctaTitle: '先免费做一张，喜欢再解锁精致版',
    ctaDesc: '不用先付款：在制卡台里自由预览全部 4 套主题与 12 张照片，点击「生成收礼链接」时再选择是否解锁。',
    ctaBtn: '✨ 免费开始制作',
    updated: '价格最后更新：2026 年 12 月 20 日',
  },
  en: {
    title: 'Pricing — Free 3D Christmas Cards, Premium Unlocks from $2.99 | Yayble',
    description:
      'Yayble is free to use. Unlock all 4 themes and up to 12 photos with a one-time Single Card unlock ($2.99), a Friends Pack of 5 unlocks ($11.99) or a Holiday Pack of 10 unlocks ($17.99). No subscription, no auto-renewal, unlocks never expire.',
    badge: 'PRICING · ONE-TIME PAYMENTS · NO AUTO-RENEWAL',
    h1: 'Simple pricing: free to create, pay once to unlock Premium',
    lead: 'New Year fireworks and the classic Christmas tree are free, with a letter and up to 3 photos. ' + pointTerms.en + ' Your verified email gives you access to New Year points on any device. They are separate from Christmas unlocks. No subscription. Premium upgrades apply to Christmas trees only, adding all 4 themes, up to 12 photos and a badge-free card.',
    currencyNote: 'Prices are charged in US dollars (USD) or Chinese yuan (CNY). Taxes, where applicable, are calculated and shown at checkout.',
    plans: [
      {
        id: 'free',
        name: 'Free',
        badge: '',
        price: '$0',
        alt: '¥0 · free forever',
        cycle: 'Free forever · no card required',
        desc: 'A classic Christmas tree, free to make and send.',
        features: [
          'Classic Red & Gold theme',
          'Up to 3 photos per card',
          'All 3 holiday melodies',
          'Wax-seal letter and one-tap reply',
          'Private /c/ gift link and 9:16 QR poster',
          'Small “Made with Yayble” badge on the recipient page',
        ],
        cta: 'Make a free Christmas card',
        href: '/?mode=gift&openStudio=1&tab=cover',
      },
      {
        id: 'single',
        name: 'Single Card unlock',
        badge: '',
        price: '$2.99',
        alt: 'or ¥19.9',
        cycle: 'One-time payment · no auto-renewal',
        desc: 'Unlocks this one Premium card — ideal for an occasional card.',
        features: [
          '1 Premium unlock',
          'All 4 themes: Classic Red & Gold, Ice Blue, Blush Gold, Aurora Gold',
          'Up to 12 photos per card',
          '“Made with Yayble” badge removed',
          'Re-edit text or music of the same card without paying again',
          'Unlocks never expire',
        ],
        cta: 'Create a card, unlock at publish',
        href: '/?mode=gift&openStudio=1&tab=cover',
      },
      {
        id: 'pack5',
        name: 'Friends Pack · 5',
        badge: 'Most popular',
        price: '$11.99',
        alt: 'or ¥79 · about $2.40 each',
        cycle: 'One-time payment · no auto-renewal',
        desc: '5 Premium unlocks for your partner, family and closest friends.',
        features: [
          '5 Premium unlocks',
          'All 4 themes and up to 12 photos per card',
          '“Made with Yayble” badge removed',
          'Re-edit text or music of the same card without paying again',
          'Unlocks never expire',
          'About 20% less than buying 5 single unlocks ($11.99 vs $14.95)',
        ],
        cta: 'Create a card, unlock at publish',
        href: '/?mode=gift&openStudio=1&tab=cover',
      },
      {
        id: 'pack10',
        name: 'Holiday Pack · 10',
        badge: 'Best value',
        price: '$17.99',
        alt: 'or ¥119 · about $1.80 each',
        cycle: 'One-time payment · no auto-renewal',
        desc: '10 Premium unlocks for the whole holiday season.',
        features: [
          '10 Premium unlocks',
          'All 4 themes and up to 12 photos per card',
          '“Made with Yayble” badge removed',
          'Re-edit text or music of the same card without paying again',
          'Unlocks never expire — use them on Valentine’s, Mother’s Day or birthdays',
          'About 40% less than buying 10 single unlocks ($17.99 vs $29.90)',
        ],
        cta: 'Create a card, unlock at publish',
        href: '/?mode=gift&openStudio=1&tab=cover',
        featured: true,
      },
    ],
    compareTitle: 'Free vs Premium',
    compareHeaders: ['Feature', 'Free', 'Premium (uses 1 unlock)'],
    compareRows: [
      ['Price', '$0 forever', 'Single $2.99 · Friends Pack $11.99 · Holiday Pack $17.99 (one-time payment, no auto-renewal)'],
      ['Themes', 'Classic Red & Gold', 'All 4: Classic Red & Gold, Ice Blue, Blush Gold, Aurora Gold'],
      ['Photos', 'Up to 3 photos per card', 'Up to 12 photos per card'],
      ['Music, letter & reply', 'Included', 'Included'],
      ['Brand badge on recipient page', 'Shown', 'Removed automatically'],
      ['Re-edit the same card', '—', 'No extra unlock while theme and photos stay the same'],
      ['Unlock expiry', '—', 'Never expires'],
    ],
    payTitle: 'Payments & refunds',
    payCards: [
      {
        h: 'Who processes payment',
        p: 'Payments are securely processed by Waffo Pancake as Merchant of Record (the legal seller of record). USD orders accept cards, Apple Pay and Google Pay (plus WeChat Pay / Alipay where offered); CNY orders are paid with WeChat Pay or Alipay. We never see or store your full card number.',
      },
      {
        h: 'Receipts & restore',
        p: 'New Year points go to the email verified before checkout. For help recovering Christmas unlocks, contact support@yayble.com from the email on your receipt.',
      },
      {
        h: 'Refund policy',
        p: 'Unused unlocks are fully refundable within 7 days of purchase. Unlocks already consumed or Premium gift links already generated are non-refundable. Duplicate or incorrect charges are refunded in full. See Section 6 of our Terms of Service for details.',
      },
    ],
    faqTitle: 'Pricing FAQ',
    faqs: [
      ['What is the difference between Free and Premium?', 'Free includes the Classic Red & Gold theme, up to 3 published photos per card, all 3 melodies and the wax-seal letter, with a small “Made with Yayble” badge on the recipient page. Premium unlocks all 4 themes, up to 12 photos per card, and removes the badge.'],
      ['What does one “unlock” cover?', 'One unlock covers one Premium card — it is used when you publish the card and generate its gift link. Re-editing the text or music of the same card and publishing again does not use another unlock while its theme and photos stay the same.'],
      ['Is this a subscription? Will I be charged again?', 'No. The Single Card unlock, Friends Pack and Holiday Pack are all one-time payments. There is no subscription, no auto-renewal and no recurring charge.'],
      ['Do unlocks expire if I do not use them all?', 'No. Unlocks never expire, so you can save them for Valentine’s Day, Mother’s Day, birthdays or next holiday season.'],
      ['Do I need an account? What if I switch phones?', 'Free features need no sign-in. After switching devices or clearing cookies, open Points on the New Year page and verify your original top-up email to recover your balance. Christmas unlocks stay with the browser. Contact support from your receipt email for help.'],
      ['Can I get a refund?', 'Unused unlocks can be fully refunded within 7 days of purchase. Unlocks already consumed or Premium gift links already generated are non-refundable. Duplicate or incorrect charges are refunded in full. Email support@yayble.com from your receipt email with your order number.'],
      ['Which payment methods are supported?', 'USD orders accept cards, Apple Pay and Google Pay (WeChat Pay / Alipay are also available where offered). CNY orders are paid with WeChat Pay or Alipay only. All payments are handled by Waffo Pancake.'],
      ['Are prices tax-inclusive?', 'Listed prices are exclusive of tax. Any applicable tax is calculated and shown on the checkout page, and the amount shown at checkout is the final amount charged.'],
    ],
    ctaTitle: 'Start free — unlock Premium only if you love it',
    ctaDesc: 'No upfront payment: preview all 4 themes and 12 photos in the studio, and choose whether to unlock when you generate the gift link.',
    ctaBtn: '✨ Start creating free',
    updated: 'Prices last updated: December 20, 2026',
  },
};

const LEGAL_COPY = {
  terms: {
    zh: {
      title: '服务条款｜悦笺 Yayble',
      description:
        '悦笺 Yayble 服务条款：服务说明、免费版与精致版额度、价格与计费（一次性付费、不自动续费）、支付、退款政策、用户内容与行为规范、免责声明与责任限制。',
      badge: '法律条款 · TERMS OF SERVICE',
      h1: '服务条款',
      updated: '最后更新：2026 年 12 月 27 日',
      intro:
        '欢迎使用悦笺（Yayble，以下简称“我们”或“本服务”）。本服务通过 https://yayble.com 提供在线 3D 互动电子贺卡的制作与分享。使用本服务或购买精致版额度，即表示你已阅读、理解并同意受本条款及《隐私政策》约束；如不同意，请停止使用本服务。',
      sections: [
        {
          h: '1. 服务说明',
          blocks: [
            { p: '悦笺是一款在线 3D 互动电子贺卡工具：你可以填写收件人与署名、主祝福语和长信，选择主题与配乐、上传照片，将贺卡发布为一条私人收礼短链（/c/...）并分享给收礼人。收礼人无需注册账号，即可在浏览器中打开贺卡。' },
            { p: '本服务是通过互联网交付的数字产品，不涉及任何实物商品的印刷、邮寄或配送。' },
          ],
        },
        {
          h: '2. 使用资格、积分与额度',
          blocks: [
            { p: '免费制作和预览无需登录。充值或使用元旦积分时，请通过邮箱验证码登录。我们按验证过的邮箱汇总已支付的元旦充值订单与积分消费，换设备后验证同一邮箱即可继续使用余额。请勿与他人分享验证码。' },
            { p: '圣诞精致版额度仍与购买时的浏览器绑定。下单时填写的收据邮箱用于接收收据，并可在你联系 support@yayble.com 时协助找回额度。请妥善保管你的设备与邮箱。' },
            { ul: ['你应遵守适用于你的法律法规使用本服务；', '如你未满 18 周岁，请在监护人同意与指导下使用付费功能。'] },
          ],
        },
        {
          h: '3. 免费版与精致版额度',
          blocks: [
            { p: '免费版可使用经典红绿金主题、每张贺卡最多发布 3 张照片、全部 3 首配乐与火漆长信，并生成收礼短链；收礼页底部会显示「用 悦笺 制作」品牌角标。' },
            { p: '精致版可使用全部 4 套主题、每张贺卡最多发布 12 张照片，并自动去掉品牌角标。每发布一张精致版贺卡（生成收礼链接）消耗 1 次额度；同一张贺卡修改文案或配乐后重新发布，只要主题与照片未变，不重复消耗额度。' },
            { p: '额度为虚拟权益，仅限本人使用，不可转让、兑换现金或退款（法律另有规定除外），且不过期。' },
          ],
        },
        {
          h: '4. 价格与计费',
          blocks: [
            { p: '当前收费方案（以定价页 https://yayble.com/zh/pricing 与结算页展示为准）：' },
            { ul: ['单张解锁：¥19.9（$2.99），含 1 次精致版解锁额度；', '亲友包：¥79（$11.99），含 5 次精致版解锁额度；', '节日包：¥119（$17.99），含 10 次精致版解锁额度。'] },
            { p: '所有购买均为一次性付费。我们不提供订阅，不会自动续费，也不会产生任何周期性扣款。页面价格除另有说明外均为未税价，适用税费会在结算页计算并显示。我们可能随时调整价格，但调整不影响已完成购买。下单时结算页显示的金额即为实际扣款金额。' },
          ],
        },
        {
          h: '5. 支付',
          blocks: [
            { p: '本服务的支付由 Waffo Pancake 作为 Merchant of Record（记录商户 / 法定销售方）处理，支付收款、收据、税费与退款均按 Waffo 的条款与隐私政策执行。我们不会接收或存储你的完整卡号或支付凭证。' },
            { p: '美元（USD）订单可使用银行卡、Apple Pay 或 Google Pay 支付（在支持的地区也可使用微信支付 / 支付宝）；人民币（CNY）订单仅支持微信支付与支付宝。收据将由 Waffo 发送至你在下单时填写的邮箱。' },
          ],
        },
        {
          h: '6. 退款与取消',
          blocks: [
            { p: '本服务为数字内容，精致版权益在使用时即时交付，因此适用以下退款规则：' },
            {
              ul: [
                '未使用额度：自购买之日起 7 天内，如该笔购买中的额度均未使用，可申请全额退款；',
                '已使用额度：已经消耗的额度（已生成精致版收礼链接）不支持退款；',
                '计费错误与重复扣款：全额退回；',
                '法定权利：本条款不限制你依据居住地消费者法律享有的强制性权利（例如欧盟 / 英国用户享有的 14 天无理由撤回权，在你同意提供数字内容后即告消灭）。',
              ],
            },
            { p: '本服务没有订阅，无需取消。如需退款，请在上述期限内使用收据邮箱发送邮件至 support@yayble.com，并附上订单号。审核通过的退款由 Waffo 原路退回至你的付款方式，通常在 5–10 个工作日内到账。' },
          ],
        },
        {
          h: '7. 你的内容',
          blocks: [
            { p: '你上传的照片、文字及其他内容（“你的内容”）的所有权归你所有。你授予我们一项有限、非独占、全球范围的许可，仅为运营本服务及向打开链接的人展示你的贺卡而存储、处理和展示你的内容。你确认你对上传的内容（包括他人照片）拥有必要的权利与同意，且不侵犯任何人的权益。' },
            { p: '照片会在你的浏览器中压缩为 WebP 后随贺卡一同存储。任何拿到贺卡链接的人都可以查看贺卡内容，请只将链接分享给你信任的人。贺卡链接已设置 noindex，不会被公开索引。' },
            { p: '你在首页留言板发布的留言（含昵称）会公开展示，其他访客可以看到。请勿在留言中填写手机号、邮箱、订单号等个人信息；如需私下协助，请发送邮件至 support@yayble.com。我们有权隐藏或删除含有违法、广告、链接或不当内容的留言。' },
          ],
        },
        {
          h: '8. 行为规范',
          blocks: [
            { p: '你同意不会：' },
            {
              ul: [
                '上传或分享违法、诽谤、骚扰、仇恨、色情、涉及未成年人剥削，或侵犯他人知识产权与隐私权的内容；',
                '未经许可上传他人照片；',
                '在公开留言中发布广告、链接、垃圾信息或他人隐私；',
                '将本服务用于垃圾信息、钓鱼、欺诈、恶意软件或欺骗性冒充；',
                '探测、抓取、过载或干扰本服务，或绕过额度校验等技术限制；',
                '未经我们书面许可转售或再许可本服务；',
                '违反任何适用法律、法规或支付网络规则。',
              ],
            },
            { p: '如我们合理认为你违反了上述规则、付款被撤销或存在欺诈，或法律要求，我们可移除内容、停用链接，或暂停、终止你的访问权限（无需事先通知）。' },
          ],
        },
        {
          h: '9. 知识产权',
          blocks: [
            { p: '本服务及其中的 3D 引擎、模板、插画、配乐编曲、文字、设计与软件，归悦笺或其许可方所有，并受法律保护。我们授予你一项有限、个人、不可转让的许可，用于使用本服务制作和分享贺卡。除法律允许外，你不得复制、修改、反向工程、转售或再分发本服务及其素材。' },
          ],
        },
        {
          h: '10. 服务可用性与变更',
          blocks: [
            { p: '我们会努力保持服务可用，但本服务按“现状”和“可用”状态提供。我们不保证服务不中断、无错误，也不保证贺卡与照片会被永久保存。在可行的情况下，我们会提前合理通知后修改、暂停或停止某项功能（或整个服务）。如我们停止某项付费功能，将按未使用额度比例退款或提供替代方案。' },
            { p: '请勿在贺卡中填写身份证号、财务信息、密码等敏感信息。' },
          ],
        },
        {
          h: '11. 免责声明与责任限制',
          blocks: [
            { p: '在法律允许的最大范围内，本服务不附带任何明示或默示的保证，包括适销性、特定用途适用性与不侵权保证。' },
            { p: '在法律允许的最大范围内，我们不对间接、附带、特殊、后果性或惩罚性损害，或数据、利润、商誉损失承担责任。就与本服务相关的任何索赔，我们的累计责任以以下较高者为限：(a) 你在索赔事件发生前 12 个月内向我们支付的金额；或 (b) 20 美元。本条款不排除或限制依法不可排除或限制的责任。' },
          ],
        },
        {
          h: '12. 终止',
          blocks: [
            { p: '你可以随时停止使用本服务。如你严重违反本条款、我们怀疑存在欺诈或滥用，或法律要求，我们可暂停或终止你的访问权限。如我们因不可归责于你的原因终止服务，将退还你未使用的额度；如因违约终止，未使用额度可在法律允许范围内不予退还。' },
          ],
        },
        {
          h: '13. 条款变更',
          blocks: [
            { p: '我们可能不时更新本条款，并在本页面发布更新版本及新的“最后更新”日期；如属重大变更，我们会在服务内以合理方式提示。变更生效后继续使用本服务，即视为你接受更新后的条款。' },
          ],
        },
        {
          h: '14. 适用法律与争议解决',
          blocks: [
            { p: '本条款适用悦笺运营者所在地的法律，不考虑冲突法规则。在提起正式索赔前，请先联系 support@yayble.com，以便我们尝试友好解决。如争议无法友好解决，将提交运营者所在地有管辖权的法院处理。你居住地法律赋予的强制性消费者保护不受影响。' },
          ],
        },
        {
          h: '15. 联系我们',
          blocks: [{ p: '如对本条款、订单或退款有任何疑问，请联系 support@yayble.com，我们通常在 2 个工作日内回复。' }],
        },
      ],
      footNote: '如对本条款有任何疑问，请发送邮件至 support@yayble.com，我们通常在 2 个工作日内回复。',
    },
    en: {
      title: 'Terms of Service | Yayble',
      description:
        'Yayble Terms of Service: the service, free plan and Premium unlocks, pricing and billing (one-time payments, no auto-renewal), payment, refund policy, your content, acceptable use, disclaimers and liability.',
      badge: 'LEGAL · TERMS OF SERVICE',
      h1: 'Terms of Service',
      updated: 'Last updated: December 27, 2026',
      intro:
        'Welcome to Yayble (“Yayble”, “we”, “us” or “our”). Yayble provides an online service for creating and sharing interactive 3D greeting cards at https://yayble.com (the “Service”). By using the Service or purchasing Premium unlocks, you confirm that you have read, understood and agree to be bound by these Terms and our Privacy Policy. If you do not agree, please do not use the Service.',
      sections: [
        {
          h: '1. The Service',
          blocks: [
            { p: 'Yayble lets you add recipient and sender names, a headline, a letter, photos, a theme and music, publish the card as a private link (/c/...) and share that link. Recipients can open the card in a browser without an account.' },
            { p: 'The Service is a digital product delivered over the internet. No physical goods are printed, shipped or delivered.' },
          ],
        },
        {
          h: '2. Eligibility, points and unlocks',
          blocks: [
            { p: 'Free cards and previews need no sign-in. To top up or spend New Year points, verify your email with a one-time code. We use the verified address to match your paid orders and spending. Verify the same address on a new device to use your balance. Keep verification codes private.' },
            { p: 'Christmas Premium unlocks remain linked to the browser used at checkout. The receipt email you enter at checkout is used to send your receipt and to help restore unlocks when you contact support@yayble.com. Keep your device and email account secure.' },
            { ul: ['You must use the Service in compliance with the laws that apply to you.', 'If you are under 18, please use paid features only with the consent and supervision of a parent or guardian.'] },
          ],
        },
        {
          h: '3. Free plan & Premium unlocks',
          blocks: [
            { p: 'The free plan includes the Classic Red & Gold theme, up to 3 published photos per card, all 3 melodies, the wax-seal letter and a private gift link; the recipient page shows a small “Made with Yayble” badge.' },
            { p: 'Premium unlocks all 4 themes, up to 12 photos per card, and removes the badge. One Premium unlock is consumed when you publish a Premium card (generate its gift link). Re-editing the text or music of the same card and publishing it again does not consume another unlock as long as its theme and photos are unchanged.' },
            { p: 'Unlocks are virtual benefits for personal use only. They cannot be transferred, exchanged for cash or refunded except as required by law, and they do not expire.' },
          ],
        },
        {
          h: '4. Pricing & billing',
          blocks: [
            { p: 'Current paid plans (as shown on our Pricing page at https://yayble.com/pricing and at checkout):' },
            { ul: ['Single Card unlock: USD 2.99 / CNY 19.90, including 1 Premium unlock.', 'Friends Pack: USD 11.99 / CNY 79.00, including 5 Premium unlocks.', 'Holiday Pack: USD 17.99 / CNY 119.00, including 10 Premium unlocks.'] },
            { p: 'All purchases are one-time payments. We do not offer subscriptions, and nothing is charged automatically or on a recurring basis. Listed prices are exclusive of applicable taxes unless stated otherwise; any tax is calculated and displayed at checkout. We may change prices at any time, but changes do not affect purchases already completed. The amount displayed at checkout when you place an order is the amount charged.' },
          ],
        },
        {
          h: '5. Payment',
          blocks: [
            { p: 'Payments are processed by Waffo Pancake, which acts as Merchant of Record (the legal seller of record) for purchases made through the Service. Waffo handles payment collection, receipts, tax and refunds in accordance with its own terms and privacy policy. We never receive or store your full card number or payment credentials.' },
            { p: 'USD orders can be paid with cards, Apple Pay or Google Pay (and, where offered, WeChat Pay or Alipay). CNY orders can be paid with WeChat Pay or Alipay only. A receipt is sent by Waffo to the email address you provide at checkout.' },
          ],
        },
        {
          h: '6. Refunds & cancellation',
          blocks: [
            { p: 'Because the Service is digital and Premium features are delivered immediately when used, the following refund rules apply:' },
            {
              ul: [
                'Unused unlocks: you may request a full refund within 7 days of purchase if none of the unlocks from that purchase have been used.',
                'Used unlocks: unlocks that have already been consumed (a Premium gift link has been generated) are non-refundable.',
                'Billing errors and duplicate charges: refunded in full.',
                'Statutory rights: nothing in these Terms limits mandatory consumer rights available to you under the laws of your place of residence (for example, a 14-day right of withdrawal in the EU or UK, which is lost once digital content is supplied with your consent).',
              ],
            },
            { p: 'There is no subscription to cancel. To request a refund, email support@yayble.com within the applicable period with your receipt email and order number. Approved refunds are issued by Waffo to the original payment method, usually within 5–10 business days.' },
          ],
        },
        {
          h: '7. Your content',
          blocks: [
            { p: 'You keep all rights to the photos, text and other content you upload (“Your Content”). You grant us a limited, non-exclusive, worldwide licence to store, process and display Your Content solely to operate the Service and show your card to people who open your link. You confirm that you have the rights and consents needed to upload Your Content (including photos of other people) and that it does not infringe anyone’s rights.' },
            { p: 'Photos are compressed in your browser to WebP and stored with the card. Anyone who has the card link can view the card, so share links only with people you trust. Card links are marked noindex and are not listed publicly.' },
            { p: 'Feedback you post in the homepage feedback board (including your nickname) is shown publicly and can be seen by other visitors. Do not include phone numbers, email addresses, order numbers or other personal details in your message — if you need help privately, email support@yayble.com instead. We may hide or delete feedback that contains unlawful, advertising, link or otherwise inappropriate content.' },
          ],
        },
        {
          h: '8. Acceptable use',
          blocks: [
            { p: 'You agree not to:' },
            {
              ul: [
                'upload or share content that is unlawful, defamatory, harassing, hateful, sexually explicit, exploitative of minors, or that infringes intellectual property or privacy rights;',
                'upload photos of other people without their permission;',
                'post advertising, links, spam or other people’s private information in the public feedback board;',
                'use the Service for spam, phishing, fraud, malware or deceptive impersonation;',
                'probe, scrape, overload or interfere with the Service, or bypass technical limits such as credit checks;',
                'resell or sublicense access to the Service without our written permission;',
                'violate any applicable law, regulation or payment network rule.',
              ],
            },
            { p: 'We may remove content, disable links or suspend or terminate access, with or without notice, if we reasonably believe these rules are breached, a payment is reversed or fraudulent, or the law requires it.' },
          ],
        },
        {
          h: '9. Intellectual property',
          blocks: [
            { p: 'The Service, including its 3D engine, templates, artwork, music arrangements, text, design and software, is owned by Yayble or its licensors and protected by applicable law. We grant you a limited, personal, non-transferable licence to use the Service to create and share cards. You may not copy, modify, reverse engineer, resell or redistribute the Service or its assets except as permitted by law.' },
          ],
        },
        {
          h: '10. Availability & changes',
          blocks: [
            { p: 'We work to keep the Service available, but it is provided “as is” and “as available”. We do not guarantee uninterrupted or error-free operation, or that cards and photos will be stored indefinitely. We may modify, suspend or discontinue features (or the whole Service) with reasonable notice where practicable. If we discontinue a paid feature, we will offer a pro-rata refund or alternative for unused unlocks.' },
            { p: 'Please do not use the Service for sensitive information such as identity numbers, financial details or passwords.' },
          ],
        },
        {
          h: '11. Disclaimers & limitation of liability',
          blocks: [
            { p: 'To the fullest extent permitted by law, the Service is provided without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose and non-infringement.' },
            { p: 'To the fullest extent permitted by law, we are not liable for indirect, incidental, special, consequential or punitive damages, or for loss of data, profits or goodwill. Our total aggregate liability for any claim relating to the Service is limited to the greater of (a) the amount you paid us in the 12 months before the event giving rise to the claim, or (b) USD 20. Nothing in these Terms excludes or limits liability that cannot be excluded or limited by law.' },
          ],
        },
        {
          h: '12. Termination',
          blocks: [
            { p: 'You may stop using the Service at any time. We may suspend or terminate access if you materially breach these Terms, if we suspect fraud or abuse, or where required by law. If we terminate for reasons not attributable to your breach, we will refund unused unlocks. Where access is terminated for breach, unused unlocks may be forfeited to the extent permitted by law.' },
          ],
        },
        {
          h: '13. Changes to these Terms',
          blocks: [
            { p: 'We may update these Terms from time to time. We will post the updated version on this page with a new “Last updated” date and, for material changes, give reasonable notice on the Service. Continued use after the effective date means you accept the updated Terms.' },
          ],
        },
        {
          h: '14. Governing law & disputes',
          blocks: [
            { p: 'These Terms are governed by the laws of the jurisdiction in which the operator of Yayble is established, without regard to conflict-of-law rules. Before bringing a formal claim, please contact support@yayble.com so we can try to resolve the issue informally. If a dispute cannot be resolved amicably, it will be submitted to the competent courts at the operator’s place of establishment. Mandatory consumer protections in your country of residence are not affected.' },
          ],
        },
        {
          h: '15. Contact',
          blocks: [{ p: 'Questions about these Terms, orders or refunds: support@yayble.com. We usually reply within 2 business days.' }],
        },
      ],
      footNote: 'Questions about these Terms? Email support@yayble.com — we usually reply within 2 business days.',
    },
  },
  privacy: {
    zh: {
      title: '隐私政策｜悦笺 Yayble',
      description:
        '悦笺 Yayble 隐私政策：我们收集哪些信息（贺卡内容、照片、订单邮箱、匿名设备 Cookie）、如何使用与共享（Cloudflare、Waffo Pancake）、保留期限与你的数据权利。',
      badge: '隐私政策 · PRIVACY POLICY',
      h1: '隐私政策',
      updated: '最后更新：2026 年 12 月 27 日',
      intro:
        '悦笺（Yayble，以下简称“我们”）通过 https://yayble.com 提供 3D 互动电子贺卡服务（“本服务”）。本隐私政策说明我们收集哪些信息、如何使用与共享，以及你享有的权利。数据控制者为悦笺运营者，任何隐私请求均可发送至 support@yayble.com。',
      sections: [
        {
          h: '1. 我们收集的信息',
          blocks: [
            { p: '你主动提供的信息：' },
            {
              ul: [
                '贺卡内容：收件人与发件人昵称、主祝福语、长信、选择的主题与配乐，以及你上传的照片。照片会在你的浏览器中压缩为 WebP 后再上传。',
                '我们使用邮箱发送元旦积分验证码，并将验证过的邮箱与充值、扣分记录关联。为限制重复发信，系统记录邮箱和 IP 地址的摘要、请求时间及尝试次数。',
                '订单信息：收据邮箱、商品（SKU）、金额、币种、订单状态与时间。支付由 Waffo Pancake 处理，我们不会接收或存储完整卡号或支付凭证。',
                '客服沟通：你在申请帮助、退款或删除数据时发送给我们的邮件及其中信息。',
                '留言板信息：你在首页留言板填写的昵称与留言内容。两者都会公开展示；如需私下联系我们，请发送邮件至 support@yayble.com。',
              ],
            },
            { p: '自动收集的信息：' },
            {
              ul: [
                '第一方 Cookie wl_did 是随机的设备标识，有效期 1 年，用于识别圣诞额度和统计贺卡使用情况。',
                '浏览器会在本机保存最近制作的贺卡记录和未发布的草稿。预览元旦贺卡时，姓名、祝福、长信和照片都留在本机。',
                '我们按浏览器标识统计元旦贺卡预览、制卡、分享、拆封、转送、回赠与充值。记录包括操作时间、效果或来源渠道、相关贺卡或订单编号。统计日志不包含姓名、信件、照片或邮箱。',
                '技术数据：IP 地址、浏览器类型、时间戳、请求地址等常规服务器日志，由托管服务商为安全、防滥用与稳定性目的处理。',
              ],
            },
          ],
        },
        {
          h: '2. 我们如何使用信息',
          blocks: [
            { p: '我们使用上述信息用于：生成并在私人链接中展示你的贺卡、统计打开次数；创建订单、发放与扣减额度、发送收据并协助找回额度；回复客服与退款请求；展示公开留言；防范滥用、欺诈与攻击；履行法律与税务义务；以及了解整体使用情况以改进服务。' },
          ],
        },
        {
          h: '3. Cookie 与本地存储',
          blocks: [
            { p: '我们仅使用运行本服务所必需的 Cookie 与本地存储：' },
            {
              ul: [
                '元旦积分使用两个 HttpOnly Cookie。ny_challenge 用于核对验证码，10 分钟有效。ny_session 保存当前设备的登录状态，30 天有效。线上名称带有 __Host- 前缀。退出或清除 Cookie 后，可重新验证原邮箱找回余额。',
                '以 winter-letter- 开头的 localStorage 键（功能性）：在你的设备上记住最近制作的贺卡与草稿，可随时在浏览器设置中清除。',
                '从编辑器验证邮箱或充值元旦积分时，IndexedDB 会在本机暂存草稿及所附照片。验证完成、关闭验证窗口或正常从收银台返回并恢复草稿后删除对应的副本。sessionStorage 用于在同一标签页恢复充值进度、找回已生成的链接、带入回赠或转送的署名。验证码发送后，同一标签页也会暂存待验证的邮箱和发送时间，便于从邮件应用切换回来。',
              ],
            },
            { p: '我们使用 Google Analytics 4（衡量 ID：G-2M11Z5YRWH）与 pvuv.ai 进行访问统计，以了解页面访问量、来源渠道、设备与浏览器类型及大致地区等汇总信息。这些工具可能设置或读取统计用 Cookie，并接收你的 IP 地址等技术数据；我们不会将其用于广告投放，也不会出售这些数据。你可以通过浏览器设置屏蔽 Cookie，或安装 Google Analytics 选择退出浏览器插件来拒绝统计。' },
          ],
        },
        {
          h: '4. 共享与披露',
          blocks: [
            { p: '我们不会出售你的个人信息，仅在以下情形共享：' },
            {
              ul: [
                'Waffo Pancake（Merchant of Record 与支付处理方）：接收你的收据邮箱与订单信息，用于处理支付、发送收据、处理税费与退款，以及遵守支付网络规则。',
                'Cloudflare 提供托管、数据库和邮件发送服务，处理贺卡内容、照片、技术日志和发往你邮箱的验证码。',
                'Google（Google Analytics 4）：接收页面访问、来源渠道、设备与浏览器类型、大致地区等技术数据，用于生成访问统计报告。',
                'pvuv.ai（访问统计）：接收页面浏览与来源渠道等技术数据，用于统计访问量。',
                'jsDelivr（开源 CDN）：当 3D 渲染库从 CDN 加载时，你的浏览器会连接 jsDelivr，其可能收到 IP 地址、浏览器类型等技术请求数据。',
                '法律要求或为保护我们、用户或公众的权益与安全所必需时，向主管机关或其他相关方披露。',
                '如发生合并、收购或资产出售，在适用法律要求的范围内向承接方披露并通知你。',
              ],
            },
            { p: '打开你分享的贺卡链接的收礼人可以看到贺卡内容。' },
          ],
        },
        {
          h: '5. 数据保留',
          blocks: [
            { p: '贺卡内容与照片在贺卡链接存续期间保留；你可以联系我们删除贺卡及其照片。订单记录按税务、会计、争议处理与反欺诈所需期限保留。客服邮件最长保留 24 个月。留言在留言存续期间保留；应你要求可删除留言。服务器日志由托管服务商为安全目的短期保留。' },
          ],
        },
        {
          h: '6. 数据安全',
          blocks: [
            { p: '我们采用 HTTPS/TLS 传输加密、HttpOnly Cookie、访问控制以及服务端订单与额度校验。但任何传输或存储方式都无法做到百分之百安全，请勿在贺卡中填写身份证号、财务信息、密码等敏感信息。' },
          ],
        },
        {
          h: '7. 你的权利',
          blocks: [
            { p: '根据你所在地区的法律，你可能有权访问、更正、删除、限制或反对处理你的信息，有权要求数据可携带，并有权撤回同意。如需行使上述权利，请发送邮件至 support@yayble.com，我们会在 30 天内回复。为便于定位你的数据，请附上贺卡链接或收据邮箱。你也可以向当地数据保护机构投诉。' },
          ],
        },
        {
          h: '8. 跨境传输',
          blocks: [
            { p: '我们使用全球化的服务提供商（Cloudflare、Waffo、Google、pvuv.ai），因此你的信息可能在你居住地以外的国家或地区处理。在适用法律要求时，我们会采用标准合同条款等适当保障措施。' },
          ],
        },
        {
          h: '9. 未成年人',
          blocks: [
            { p: '本服务不面向未满 13 周岁（或你所在国家/地区规定的最低年龄）的儿童。我们不会主动收集儿童的个人信息；如你认为有儿童向我们提供了信息，请联系 support@yayble.com，我们会尽快删除。' },
          ],
        },
        {
          h: '10. 政策变更',
          blocks: [
            { p: '我们可能不时更新本隐私政策，并在本页面发布新版本及新的“最后更新”日期；如属重大变更，我们会在服务内以合理方式提示。' },
          ],
        },
        {
          h: '11. 联系我们',
          blocks: [{ p: '如对本隐私政策有任何疑问或请求，请发送邮件至 support@yayble.com，我们通常在 2 个工作日内回复。' }],
        },
      ],
      footNote: '如对本隐私政策有任何疑问或请求，请发送邮件至 support@yayble.com，我们通常在 2 个工作日内回复。',
    },
    en: {
      title: 'Privacy Policy | Yayble',
      description:
        'Yayble Privacy Policy: what we collect (card content, photos, receipt email, anonymous device cookie), how we use and share it (Cloudflare, Waffo Pancake), retention and your data rights.',
      badge: 'PRIVACY · PRIVACY POLICY',
      h1: 'Privacy Policy',
      updated: 'Last updated: December 27, 2026',
      intro:
        'Yayble (“we”, “us” or “our”) provides interactive 3D greeting cards at https://yayble.com (the “Service”). This Privacy Policy explains what information we collect, how we use and share it, and the rights you have. The data controller is the operator of Yayble, reachable at support@yayble.com for any privacy request.',
      sections: [
        {
          h: '1. Information we collect',
          blocks: [
            { p: 'Information you provide:' },
            {
              ul: [
                'Card content: recipient and sender names, headline, letter, chosen theme and music, and photos you upload. Photos are compressed in your browser to WebP before upload.',
                'We use your email to deliver one-time codes and link your verified address to New Year top-ups and spending. To limit repeated requests we record hashes of email and IP addresses, request times and attempt counts.',
                'Order information: receipt email, product (SKU), amount, currency, order status and timestamps. Payments are processed by Waffo Pancake; we never receive or store full card numbers or payment credentials.',
                'Support communications: emails and information you send us when requesting help, a refund or a data deletion.',
                'Feedback board: the nickname and message you submit in the homepage feedback box. Both are shown publicly; to contact us privately, email support@yayble.com.',
              ],
            },
            { p: 'Information collected automatically:' },
            {
              ul: [
                'The wl_did first-party cookie holds a random browser identifier for one year. It connects Christmas unlocks to this browser and helps count card activity.',
                'Your browser saves recent card details and unpublished drafts locally. Names, wishes, letters and photos stay on your device while you preview a New Year card.',
                'We count New Year previews, cards created, shares, opens, forwards, replies and top-ups by browser identifier. We record the time, effect or channel and related card or order IDs. The activity log excludes names, letters, photos and email addresses.',
                'Technical data: standard server logs such as IP address, browser type, timestamps and requested URLs, processed by our hosting provider for security, abuse prevention and reliability.',
              ],
            },
          ],
        },
        {
          h: '2. How we use information',
          blocks: [
            { p: 'We use information to: generate and display your card at its private link and count views; create orders, grant and deduct unlocks, send receipts and help restore unlocks; respond to support and refund requests; display public feedback; protect the Service against abuse, fraud and attacks; comply with legal and tax obligations; and understand aggregate usage to improve the Service.' },
          ],
        },
        {
          h: '3. Cookies & local storage',
          blocks: [
            { p: 'We use only the cookies and storage needed to run the Service:' },
            {
              ul: [
                'New Year points use two HttpOnly cookies. The ny_challenge cookie links a code to the requesting browser for 10 minutes. The ny_session cookie keeps you signed in for 30 days. On HTTPS their names start with __Host-. After signing out or clearing cookies, verify the same address to recover your balance.',
                'localStorage keys starting with winter-letter- (functional): remember your recent cards and drafts on your device; you can clear them in your browser settings at any time.',
                'When you verify your email from the editor or top up, IndexedDB temporarily stores your draft and photos on this device. We remove the relevant copy when verification completes, you close the verification dialog, or we restore your draft on a normal return from checkout. We use sessionStorage to resume checkout, recover a published link and fill in names when you reply or forward in the same tab. While verification is pending, this tab also remembers the email and request time so you can switch to your mail app and back.',
              ],
            },
            { p: 'We use Google Analytics 4 (measurement ID: G-2M11Z5YRWH) and pvuv.ai for visit analytics, so we can understand aggregate page views, referral sources, device and browser types and approximate region. These tools may set or read analytics cookies and receive technical data such as your IP address; we do not use them for advertising and do not sell this data. You can refuse analytics by blocking cookies in your browser or installing the Google Analytics opt-out browser add-on.' },
          ],
        },
        {
          h: '4. Sharing & disclosure',
          blocks: [
            { p: 'We do not sell your personal information. We share it only with:' },
            {
              ul: [
                'Waffo Pancake (Merchant of Record and payment processor): receives your receipt email and order details to process payments, send receipts, handle tax and refunds, and comply with payment network rules.',
                'Cloudflare hosts the site and database and delivers verification emails. It processes card content, photos, technical logs, email addresses and verification messages on our behalf.',
                'Google (Google Analytics 4): receives technical data such as page views, referral source, device and browser type and approximate region to produce visit analytics reports.',
                'pvuv.ai (visit analytics): receives technical data such as page views and referral source to measure traffic.',
                'jsDelivr (open-source CDN): when the 3D library is loaded from the CDN, your browser connects to jsDelivr, which may receive technical request data such as your IP address and browser type.',
                'Authorities or other parties where required by law, or where necessary to protect our rights, users or safety.',
                'A successor in a merger, acquisition or sale of assets, with notice to you where required.',
              ],
            },
            { p: 'Recipients of a card can see its content when they open the link you shared.' },
          ],
        },
        {
          h: '5. Data retention',
          blocks: [
            { p: 'Card content and photos are kept while the card link exists; contact us to have a card and its photos deleted. Order records are kept as long as needed for tax, accounting, dispute resolution and fraud prevention. Support emails are kept for up to 24 months. Feedback messages are kept while the message exists; you can ask us to remove a message at any time. Server logs are retained by our hosting provider for a short period for security purposes.' },
          ],
        },
        {
          h: '6. Data security',
          blocks: [
            { p: 'We use HTTPS/TLS in transit, HttpOnly cookies, access controls and server-side validation of orders and unlocks. No method of transmission or storage is completely secure, so please do not put sensitive information (such as ID numbers, financial details or passwords) in your cards.' },
          ],
        },
        {
          h: '7. Your rights',
          blocks: [
            { p: 'Depending on where you live, you may have the right to access, correct, delete, restrict or object to the processing of your information, to data portability, and to withdraw consent. To exercise these rights, email support@yayble.com; we respond within 30 days. Include the card link or receipt email so we can locate your data. You may also lodge a complaint with your local data protection authority.' },
          ],
        },
        {
          h: '8. International data transfers',
          blocks: [
            { p: 'We use global service providers (Cloudflare, Waffo, Google and pvuv.ai), so your information may be processed in countries other than the one where you live. Where required, we rely on appropriate safeguards such as standard contractual clauses.' },
          ],
        },
        {
          h: '9. Children',
          blocks: [
            { p: 'The Service is not directed to children under 13 (or the minimum age required in your country). We do not knowingly collect personal information from children. If you believe a child has provided information to us, contact support@yayble.com and we will delete it.' },
          ],
        },
        {
          h: '10. Changes to this Policy',
          blocks: [
            { p: 'We may update this Privacy Policy from time to time. We will post the new version on this page with a new “Last updated” date and, for material changes, give reasonable notice on the Service.' },
          ],
        },
        {
          h: '11. Contact',
          blocks: [{ p: 'For privacy questions or requests, email support@yayble.com. We usually reply within 2 business days.' }],
        },
      ],
      footNote: 'Questions about this Privacy Policy? Email support@yayble.com — we usually reply within 2 business days.',
    },
  },
};

const INFO_CSS = `
    :root {
      color-scheme: dark;
      --bg: #081523;
      --ink: #f8f2e5;
      --muted: #b7c5c9;
      --gold: #e8c68b;
      --accent: #873748;
      --panel: rgba(15, 31, 44, 0.78);
      --line: rgba(232, 198, 139, 0.24);
      --serif: Georgia, 'Songti SC', 'STSong', 'Noto Serif CJK SC', serif;
      --sans: 'PingFang SC', 'Microsoft YaHei', system-ui, -apple-system, sans-serif;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      color: var(--ink);
      font-family: var(--sans);
      background:
        radial-gradient(ellipse 90% 50% at 50% -10%, rgba(71, 184, 156, 0.16), transparent 65%),
        radial-gradient(ellipse 70% 45% at 85% 15%, rgba(232, 198, 139, 0.12), transparent 60%),
        linear-gradient(180deg, #081523 0%, #0e2236 52%, #07111c 100%);
      line-height: 1.7;
    }
    a { color: inherit; text-decoration: none; }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      background: rgba(8, 21, 35, 0.84);
      border-bottom: 1px solid rgba(232, 198, 139, 0.18);
    }
    .topbar-inner {
      max-width: 1080px;
      margin: 0 auto;
      padding: 13px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font: 600 18px/1 var(--serif);
      color: var(--gold);
      letter-spacing: 0.06em;
    }
    .brand-seal {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: block;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
    }
    .nav-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .nav-link { padding: 6px 10px; font-size: 13px; color: var(--muted); border-radius: 999px; }
    .nav-link:hover, .nav-link.active { color: var(--gold); }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 11px 22px;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 600;
      transition: transform 0.2s, filter 0.2s, border-color 0.2s;
    }
    .btn:hover { transform: translateY(-1px); filter: brightness(1.1); }
    .btn-primary {
      background: linear-gradient(135deg, #963b4e, #712638);
      border: 1px solid rgba(232, 198, 139, 0.65);
      color: #fff8ea;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
    }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--line);
      color: var(--ink);
    }
    .btn-sm { padding: 7px 14px; font-size: 12.5px; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 0 20px; }
    .hero { text-align: center; padding: 56px 0 34px; }
    .badge {
      display: inline-block;
      padding: 5px 14px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.1em;
      color: var(--gold);
      background: rgba(232, 198, 139, 0.12);
      border: 1px solid rgba(232, 198, 139, 0.38);
      margin-bottom: 18px;
    }
    h1 {
      margin: 0 auto 16px;
      max-width: 840px;
      font: 600 clamp(27px, 4.2vw, 44px)/1.22 var(--serif);
      color: #fff8ea;
      letter-spacing: 0.01em;
    }
    .hero :is(h1, .lead, .currency-note) { text-wrap: balance; }
    .lead { max-width: 760px; margin: 0 auto 14px; font-size: clamp(15px, 1.5vw, 17px); color: var(--muted); }
    .currency-note { max-width: 720px; margin: 14px auto 0; font-size: 12.5px; color: #93a7ac; }
    section { padding: 30px 0; }
    h2 {
      font: 600 clamp(21px, 2.6vw, 29px)/1.3 var(--serif);
      color: var(--gold);
      margin: 0 0 20px;
      text-align: center;
    }
    .plans { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; align-items: stretch; padding-top: 8px; }
    .plan {
      position: relative;
      display: flex;
      flex-direction: column;
      padding: 24px 20px 20px;
      border-radius: 20px;
      background: var(--panel);
      border: 1px solid var(--line);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.24);
    }
    .plan.featured {
      border-color: rgba(232, 198, 139, 0.72);
      background: linear-gradient(165deg, rgba(135, 55, 72, 0.32), rgba(15, 31, 44, 0.86));
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.36);
    }
    .plan-badge {
      position: absolute;
      top: -11px;
      right: 18px;
      padding: 3px 11px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: #2a1410;
      background: linear-gradient(135deg, #f0d39a, #d9ae68);
    }
    .plan-name { margin: 0 0 12px; font: 600 17px/1.35 var(--serif); color: #fff6e5; }
    .plan-price { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; }
    .plan-price strong { font: 700 34px/1.1 var(--serif); color: #fff8ea; letter-spacing: -0.01em; }
    .plan-price span { font-size: 12.5px; color: var(--muted); }
    .plan-cycle {
      display: inline-block;
      align-self: flex-start;
      margin: 10px 0 0;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--gold);
      background: rgba(232, 198, 139, 0.1);
      border: 1px solid rgba(232, 198, 139, 0.32);
    }
    .plan-desc { margin: 12px 0; font-size: 13.5px; color: var(--muted); }
    .plan-features { list-style: none; margin: 0 0 18px; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    .plan-features li { display: flex; gap: 8px; font-size: 13.5px; color: #dfe7e4; line-height: 1.55; }
    .tick {
      flex: none;
      width: 18px;
      height: 18px;
      margin-top: 2px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-size: 10.5px;
      font-weight: 700;
      color: #16241f;
      background: rgba(232, 198, 139, 0.85);
    }
    .plan-cta { margin-top: auto; width: 100%; }
    .updated-note { text-align: center; font-size: 12px; color: #8fa3a8; margin: 14px 0 0; }
    .table-wrap {
      overflow-x: auto;
      border-radius: 18px;
      border: 1px solid var(--line);
      background: var(--panel);
    }
    table { width: 100%; border-collapse: collapse; min-width: 600px; font-size: 13.5px; }
    th, td { padding: 13px 16px; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.08); vertical-align: top; }
    th { color: var(--gold); font-weight: 600; background: rgba(232, 198, 139, 0.08); }
    tr:last-child td { border-bottom: 0; }
    td:nth-child(2) { color: #fff6e5; }
    .pay-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; }
    .pay-card { padding: 20px; border-radius: 18px; background: var(--panel); border: 1px solid var(--line); }
    .pay-card h3 { margin: 0 0 8px; font: 600 15.5px/1.4 var(--serif); color: #fff6e5; }
    .pay-card p { margin: 0; font-size: 13.5px; color: var(--muted); }
    .faq-list { display: flex; flex-direction: column; gap: 10px; max-width: 820px; margin: 0 auto; }
    .faq {
      border-radius: 14px;
      border: 1px solid var(--line);
      background: var(--panel);
      padding: 14px 18px;
    }
    .faq summary { cursor: pointer; font-weight: 600; font-size: 15px; color: #fff6e5; list-style: none; }
    .faq summary::-webkit-details-marker { display: none; }
    .faq summary::after { content: '＋'; float: right; color: var(--gold); }
    .faq[open] summary::after { content: '－'; }
    .faq p { margin: 10px 0 0; font-size: 14px; color: var(--muted); }
    .doc-hero { text-align: center; padding: 50px 0 18px; }
    .doc-meta { margin: 8px 0 0; font-size: 12.5px; color: #93a7ac; letter-spacing: 0.04em; }
    .doc {
      max-width: 840px;
      margin: 0 auto 26px;
      padding: 26px 30px 10px;
      border-radius: 20px;
      background: var(--panel);
      border: 1px solid var(--line);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.24);
    }
    .doc-intro {
      margin: 0 0 6px;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      font-size: 14.5px;
      color: #e4ded1;
    }
    .doc-sec { padding: 18px 0 2px; border-bottom: 1px solid rgba(255,255,255,0.06); }
    .doc-sec:last-child { border-bottom: 0; }
    .doc-sec h2 { margin: 0 0 8px; text-align: left; font: 600 17px/1.4 var(--serif); color: var(--gold); }
    .doc-sec p { margin: 0 0 10px; font-size: 13.8px; color: var(--muted); }
    .doc-sec ul { margin: 0 0 12px; padding-left: 20px; font-size: 13.8px; color: var(--muted); }
    .doc-sec li { margin-bottom: 5px; }
    .doc a, .doc-foot a { color: var(--gold); text-decoration: underline; text-underline-offset: 2px; }
    .doc-foot {
      max-width: 840px;
      margin: 0 auto 42px;
      padding: 18px 22px;
      border-radius: 16px;
      background: rgba(232, 198, 139, 0.07);
      border: 1px solid var(--line);
      font-size: 13.5px;
      color: var(--muted);
      text-align: center;
    }
    .cta-banner {
      margin: 14px 0 40px;
      padding: 30px 24px;
      border-radius: 22px;
      text-align: center;
      background: linear-gradient(135deg, rgba(135, 55, 72, 0.42), rgba(16, 36, 56, 0.9));
      border: 1px solid rgba(232, 198, 139, 0.45);
    }
    .cta-banner h2 { margin-bottom: 8px; }
    .cta-banner p { margin: 0 auto 18px; max-width: 620px; color: #e4ded1; font-size: 14px; }
    footer {
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      padding: 26px 20px 38px;
      text-align: center;
      font-size: 12.5px;
      color: var(--muted);
    }
    .foot-links { display: flex; justify-content: center; flex-wrap: wrap; gap: 10px 18px; margin-bottom: 12px; }
    .foot-links a:hover { color: var(--gold); }
    .foot-fine { font-size: 11.5px; color: #7f9499; margin-top: 6px; }
    @media (max-width: 1000px) {
      .plans { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 640px) {
      .plans { grid-template-columns: 1fr; max-width: 520px; margin: 0 auto; }
    }
    @media (max-width: 640px) {
      .nav-link { display: none; }
      .hero { padding: 38px 0 24px; }
      .doc { padding: 20px 18px 6px; }
      .doc-sec h2 { font-size: 16px; }
      .topbar-inner { padding: 11px 14px; }
      .wrap { padding: 0 14px; }
      .btn-sm { padding: 6px 11px; font-size: 12px; }
    }
`;

function linkSupportEmail(escapedHtml) {
  const re = new RegExp(SUPPORT_EMAIL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
  return escapedHtml.replace(re, `<a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>`);
}

function infoFooterHtml(isZh) {
  const links = isZh
    ? [
        ['/zh', '首页'],
        ['/zh/pricing', '定价'],
        ['/zh/terms', '服务条款'],
        ['/zh/privacy', '隐私政策'],
        ['/zh/3d-christmas-card', '3D 圣诞电子贺卡'],
        ['/zh/christmas-tree-album', '圣诞树照片相册'],
        [`mailto:${SUPPORT_EMAIL}`, SUPPORT_EMAIL],
      ]
    : [
        ['/', 'Home'],
        ['/pricing', 'Pricing'],
        ['/terms', 'Terms of Service'],
        ['/privacy', 'Privacy Policy'],
        ['/3d-christmas-card', '3D Christmas Card'],
        ['/online-christmas-tree', 'Online Photo Christmas Tree'],
        [`mailto:${SUPPORT_EMAIL}`, SUPPORT_EMAIL],
      ];
  return `  <footer>
    <div class="foot-links">${links.map(([href, label]) => `<a href="${esc(href)}">${esc(label)}</a>`).join('')}</div>
    <div>© 2026 ${isZh ? '悦笺 Yayble · 3D 互动电子贺卡' : 'Yayble · Interactive 3D Greeting Cards'}</div>
    <div class="foot-fine">${isZh ? '支付由 Waffo Pancake（Merchant of Record）安全处理' : 'Payments processed by Waffo Pancake (Merchant of Record)'}</div>
  </footer>`;
}

function renderInfoShell({ isZh, title, description, canonicalUrl, altPath, origin, active, jsonLdList, ctaHref, mainHtml }) {
  const homeHref = isZh ? '/zh' : '/';
  const enUrl = isZh ? `${origin}${altPath}` : canonicalUrl;
  const zhUrl = isZh ? canonicalUrl : `${origin}${altPath}`;
  const jsonLd = jsonLdList.map((o) => `<script type="application/ld+json">${safeLdJson(o)}</script>`).join('\n  ');
  return `<!doctype html>
<html lang="${isZh ? 'zh-CN' : 'en'}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
  <meta name="theme-color" content="#0a1824" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
${ANALYTICS_HEAD_HTML}
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(enUrl)}" />
  <link rel="alternate" hreflang="zh-CN" href="${esc(zhUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(enUrl)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  ${socialImageTags(origin, isZh)}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  ${jsonLd}
  <style>${INFO_CSS}</style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="${homeHref}">
        <img class="brand-seal" src="/favicon.svg" alt="" width="34" height="34" />
        <span>${isZh ? '悦笺' : 'Yayble'}</span>
      </a>
      <nav class="nav-actions" aria-label="Primary">
        <a class="nav-link${active === 'pricing' ? ' active' : ''}" href="${isZh ? '/zh/pricing' : '/pricing'}">${isZh ? '定价' : 'Pricing'}</a>
        <a class="nav-link${active === 'terms' ? ' active' : ''}" href="${isZh ? '/zh/terms' : '/terms'}">${isZh ? '服务条款' : 'Terms'}</a>
        <a class="nav-link${active === 'privacy' ? ' active' : ''}" href="${isZh ? '/zh/privacy' : '/privacy'}">${isZh ? '隐私政策' : 'Privacy'}</a>
        <a class="btn btn-secondary btn-sm" href="${altPath}">${isZh ? 'English' : '中文'}</a>
        <a class="btn btn-primary btn-sm" href="${ctaHref}">${isZh ? '定制我的贺卡' : 'Create a Card'}</a>
      </nav>
    </div>
  </header>
  <main class="wrap">
${mainHtml}
  </main>
${infoFooterHtml(isZh)}
</body>
</html>`;
}

/**
 * 渲染中/英文公开定价页（/pricing、/zh/pricing）
 * 完整列出方案名称、价格、计费周期（一次性、不自动续费）与包含功能，满足 Waffo 店铺审核要求
 */
export function renderPricingPage(lang, origin) {
  const isZh = lang === 'zh';
  const c = PRICING_COPY[isZh ? 'zh' : 'en'];
  const path = INFO_PATHS.pricing[isZh ? 'zh' : 'en'];
  const altPath = INFO_PATHS.pricing[isZh ? 'en' : 'zh'];
  const homeHref = isZh ? '/zh' : '/';
  const ctaHref = isZh ? '/zh?mode=gift&openStudio=1&tab=cover' : '/?mode=gift&openStudio=1&tab=cover';
  const canonicalUrl = `${origin}${path}`;

  const plansHtml = c.plans
    .map((p) => {
      const features = p.features
        .map((f) => `<li><span class="tick" aria-hidden="true">✓</span><span>${esc(f)}</span></li>`)
        .join('');
      return `
        <article class="plan${p.featured ? ' featured' : ''}" id="plan-${p.id}">
          ${p.badge ? `<span class="plan-badge">${esc(p.badge)}</span>` : ''}
          <h3 class="plan-name">${esc(p.name)}</h3>
          <div class="plan-price"><strong>${esc(p.price)}</strong><span>${esc(p.alt)}</span></div>
          <p class="plan-cycle">${esc(p.cycle)}</p>
          <p class="plan-desc">${esc(p.desc)}</p>
          <ul class="plan-features">${features}</ul>
          <a class="btn ${p.featured ? 'btn-primary' : 'btn-secondary'} plan-cta" href="${esc(p.href)}">${esc(p.cta)}</a>
        </article>`;
    })
    .join('');

  const tableRowsHtml = c.compareRows
    .map((row) => `<tr>${row.map((cell, i) => (i === 0 ? `<td><strong>${esc(cell)}</strong></td>` : `<td>${esc(cell)}</td>`)).join('')}</tr>`)
    .join('');

  const payCardsHtml = c.payCards
    .map((x) => `<article class="pay-card"><h3>${esc(x.h)}</h3><p>${linkSupportEmail(esc(x.p))}</p></article>`)
    .join('');

  const faqsHtml = c.faqs
    .map(
      ([q, a], idx) => `
        <details class="faq" ${idx === 0 ? 'open' : ''}>
          <summary>${esc(q)}</summary>
          <p>${linkSupportEmail(esc(a))}</p>
        </details>`,
    )
    .join('');

  const mainHtml = `    <section class="hero">
      <div class="badge">${esc(c.badge)}</div>
      <h1>${esc(c.h1)}</h1>
      <p class="lead">${esc(c.lead)}</p>
      <a class="btn btn-secondary" href="${homeHref}#write">${isZh ? '免费制作元旦烟花贺卡' : 'Make a free New Year card'}</a>
      <p class="currency-note">${esc(c.currencyNote)}</p>
    </section>

    <section aria-label="${isZh ? '套餐' : 'Plans'}">
      <div class="plans">${plansHtml}</div>
      <p class="updated-note">${esc(c.updated)}</p>
    </section>

    <section>
      <h2>${esc(c.compareTitle)}</h2>
      <div class="table-wrap">
        <table>
          <thead><tr>${c.compareHeaders.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${tableRowsHtml}</tbody>
        </table>
      </div>
    </section>

    <section>
      <h2>${esc(c.payTitle)}</h2>
      <div class="pay-grid">${payCardsHtml}</div>
    </section>

    <section>
      <h2>${esc(c.faqTitle)}</h2>
      <div class="faq-list">${faqsHtml}</div>
    </section>

    <div class="cta-banner">
      <h2>${esc(c.ctaTitle)}</h2>
      <p>${esc(c.ctaDesc)}</p>
      <a class="btn btn-primary" href="${esc(ctaHref)}">${esc(c.ctaBtn)}</a>
    </div>`;

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.faqs.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
  const breadLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: isZh ? '悦笺首页' : 'Yayble', item: `${origin}${homeHref}` },
      { '@type': 'ListItem', position: 2, name: isZh ? '定价' : 'Pricing', item: canonicalUrl },
    ],
  };
  // 定价页比较数字服务套餐，实际解锁在制卡流程中完成。
  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: isZh ? '悦笺 3D 电子贺卡制作服务' : 'Yayble 3D Greeting Card Maker',
    description: c.description,
    url: canonicalUrl,
    provider: { '@type': 'Organization', name: 'Yayble', url: origin },
    image: `${origin}/img/how-step3-${isZh ? 'zh' : 'en'}.webp`,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: c.title,
      itemListElement: c.plans.map((plan) => ({
        '@type': 'Offer',
        name: plan.name,
        url: `${canonicalUrl}#plan-${plan.id}`,
        price: plan.price.slice(1),
        priceCurrency: isZh ? 'CNY' : 'USD',
        itemOffered: { '@type': 'Service', name: plan.name, description: plan.desc },
      })),
    },
  };

  return renderInfoShell({
    isZh,
    title: c.title,
    description: c.description,
    canonicalUrl,
    altPath,
    origin,
    active: 'pricing',
    jsonLdList: [serviceLd, faqLd, breadLd],
    ctaHref,
    mainHtml,
  });
}

/**
 * 渲染中/英文服务条款与隐私政策页（/terms、/privacy 及 /zh 版本）
 */
export function renderLegalPage(kind, lang, origin) {
  const k = kind === 'privacy' ? 'privacy' : 'terms';
  const isZh = lang === 'zh';
  const c = LEGAL_COPY[k][isZh ? 'zh' : 'en'];
  const path = INFO_PATHS[k][isZh ? 'zh' : 'en'];
  const altPath = INFO_PATHS[k][isZh ? 'en' : 'zh'];
  const homeHref = isZh ? '/zh' : '/';
  const ctaHref = isZh ? '/zh?mode=gift&openStudio=1&tab=cover' : '/?mode=gift&openStudio=1&tab=cover';
  const canonicalUrl = `${origin}${path}`;

  const sectionsHtml = c.sections
    .map((s) => {
      const blocks = s.blocks
        .map((b) => {
          if (b.p) return `<p>${linkSupportEmail(esc(b.p))}</p>`;
          if (b.ul) return `<ul>${b.ul.map((li) => `<li>${linkSupportEmail(esc(li))}</li>`).join('')}</ul>`;
          return '';
        })
        .join('');
      return `<section class="doc-sec"><h2>${esc(s.h)}</h2>${blocks}</section>`;
    })
    .join('\n      ');

  const mainHtml = `    <section class="doc-hero">
      <div class="badge">${esc(c.badge)}</div>
      <h1>${esc(c.h1)}</h1>
      <p class="doc-meta">${esc(c.updated)}</p>
    </section>

    <article class="doc">
      <p class="doc-intro">${linkSupportEmail(esc(c.intro))}</p>
      ${sectionsHtml}
    </article>

    <div class="doc-foot">${linkSupportEmail(esc(c.footNote))}</div>`;

  const breadLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: isZh ? '悦笺首页' : 'Yayble', item: `${origin}${homeHref}` },
      { '@type': 'ListItem', position: 2, name: c.h1, item: canonicalUrl },
    ],
  };
  const webPageLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: c.h1,
    description: c.description,
    url: canonicalUrl,
    inLanguage: isZh ? 'zh-CN' : 'en',
    dateModified: '2026-12-18',
  };

  return renderInfoShell({
    isZh,
    title: c.title,
    description: c.description,
    canonicalUrl,
    altPath,
    origin,
    active: k,
    jsonLdList: [webPageLd, breadLd],
    ctaHref,
    mainHtml,
  });
}

export function buildSitemapXml(origin) {
  const urls = [
    // 英文首页唯一地址为 /（/en 已 301 到 /），中文首页为 /zh
    { loc: '/', prio: '1.0', alts: true },
    { loc: '/zh', prio: '0.95', alts: true },
    ...Object.keys(SEO_PAGES).map((p) => ({ loc: p, prio: '0.85', alt: SEO_PAGES[p].altPath, lang: SEO_PAGES[p].lang })),
    { loc: INFO_PATHS.pricing.en, prio: '0.8', alt: INFO_PATHS.pricing.zh, lang: 'en' },
    { loc: INFO_PATHS.pricing.zh, prio: '0.8', alt: INFO_PATHS.pricing.en, lang: 'zh' },
    { loc: INFO_PATHS.terms.en, prio: '0.3', alt: INFO_PATHS.terms.zh, lang: 'en' },
    { loc: INFO_PATHS.terms.zh, prio: '0.3', alt: INFO_PATHS.terms.en, lang: 'zh' },
    { loc: INFO_PATHS.privacy.en, prio: '0.3', alt: INFO_PATHS.privacy.zh, lang: 'en' },
    { loc: INFO_PATHS.privacy.zh, prio: '0.3', alt: INFO_PATHS.privacy.en, lang: 'zh' },
  ];

  const entries = urls
    .map((u) => {
      let links = '';
      if (u.alts) {
        links = `\n    <xhtml:link rel="alternate" hreflang="en" href="${esc(origin)}/" />\n    <xhtml:link rel="alternate" hreflang="zh-CN" href="${esc(origin)}/zh" />\n    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(origin)}/" />`;
      } else if (u.alt) {
        const myLang = u.lang === 'en' ? 'en' : 'zh-CN';
        const otherLang = u.lang === 'en' ? 'zh-CN' : 'en';
        links = `\n    <xhtml:link rel="alternate" hreflang="${myLang}" href="${esc(origin)}${u.loc}" />\n    <xhtml:link rel="alternate" hreflang="${otherLang}" href="${esc(origin)}${u.alt}" />`;
      }
      return `  <url>\n    <loc>${esc(origin)}${u.loc}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${u.prio}</priority>${links}\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries}\n</urlset>\n`;
}

export function buildRobotsTxt(origin) {
  return `User-agent: *\nAllow: /\nDisallow: /c/\nDisallow: /api/\nDisallow: /media/\nDisallow: /admin/\n\nSitemap: ${origin}/sitemap.xml\n`;
}
