/**
 * 《冬夜来信 · Winter Letter》全站 SEO 引擎
 * - 首页（/、/en、/zh）按语言动态输出纯英文或纯中文 TDK、Canonical、Hreflang 与 WebApplication JSON-LD
 * - 4 个高转化中英文 SEO 专题内页（SSR 秒开 + FAQPage / BreadcrumbList 结构化数据 + 一键直达 3D 制卡抽屉）
 * - 动态生成 /sitemap.xml 与 /robots.txt（自动适配任意绑定的自定义域名）
 */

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

export const SEO_PAGES = {
  '/3d-christmas-card': {
    lang: 'en',
    altPath: '/zh/3d-christmas-card',
    title: 'Interactive 3D Christmas Card Online with Music & Photos | Winter Letter',
    description:
      'Create and send an interactive 3D Christmas card as a shareable link. Recipients open a gilt greeting card to grow a 3D tree with Polaroid photos, soothing carols & your personal letter.',
    badge: '3D DIGITAL GREETING CARD · NO APP REQUIRED',
    h1: 'Interactive 3D Christmas Card You Can Send as a Link',
    lead: 'Skip postage delays and flat static ecards. Turn your photos, personal letter, and holiday melody into a gold-foil greeting card that unfolds into a glowing Christmas tree right in any browser.',
    primaryCta: { label: '✨ Create Your 3D Christmas Card', href: '/en?mode=gift&openStudio=1&tab=cover' },
    secondaryCta: { label: '👁️ Preview the 3D Card', href: '/en' },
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
    compareHeaders: ['Feature', 'Winter Letter (3D Web)', 'Physical Pop-Up Card', 'Static Image E-Card'],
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
        a: 'No. Every Winter Letter runs directly inside Safari, Chrome, Edge, WeChat, and WhatsApp in-app browsers with zero app install or account sign-up.',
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
    title: 'Online Photo Christmas Tree — Hang Polaroids on a 3D Tree Free | Winter Letter',
    description:
      'Turn your couple, family or friend photos into a glowing online Christmas tree. Upload 3–12 pictures, add a melody and send one link—no app, no sign-up.',
    badge: 'PHOTO MEMORY TREE · 360° VIEW',
    h1: 'Online Photo Christmas Tree You Can Share With One Link',
    lead: 'Instead of a plain photo collage, hang your favorite memories as vintage Polaroids on a snow-dusted 3D pine tree. Rotate it 360°, tap any photo to zoom in, and send it to the people who matter.',
    primaryCta: { label: '📷 Create My Photo Christmas Tree', href: '/en?mode=gift&openStudio=1&tab=photos' },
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
    compareTitle: 'Winter Letter Photo Tree vs. Photo Collage Apps & Printed Albums',
    compareHeaders: ['Capability', 'Winter Letter (Online 3D Tree)', 'Photo Collage Apps', 'Printed Photo Album'],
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
    title: '3D 圣诞电子贺卡在线定制｜烫金贺卡开箱 + 配乐照片长信 | 冬夜来信',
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
    compareHeaders: ['对比项', '冬夜来信（3D 网页）', '纸质立体卡', '静态图片贺卡'],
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
    title: '3D 圣诞树照片相册｜把合照挂上圣诞树，360° 旋转欣赏 | 冬夜来信',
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
    compareTitle: '冬夜来信照片树 vs 拼图 App & 纸质相册',
    compareHeaders: ['对比项', '冬夜来信（在线 3D 照片树）', '拼图 / 相册 App', '纸质相册'],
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

export const HOME_SEO = {
  en: {
    langAttr: 'en',
    title: 'Interactive 3D Christmas Card with Music & Photos | Winter Letter',
    description:
      'Create a glowing 3D Christmas card in 30 seconds: pick a holiday melody, hang Polaroid photos on a 3D tree, write a wax-seal letter and share one private link. No sign-up, no app.',
    ogTitle: '✨ Winter Letter — Interactive 3D Gilt Greeting Card',
    ogDesc:
      'Open the gilt greeting card to grow a glowing Christmas tree with Polaroid memories, soothing carols & your personal letter.',
  },
  zh: {
    langAttr: 'zh-CN',
    title: '冬夜来信 · 3D 圣诞树互动电子贺卡｜烫金贺卡、拍立得照片树与圣诞配乐',
    description:
      '在线定制《冬夜来信》3D 圣诞电子贺卡：打开烫金贺卡长出挂满拍立得合照的 3D 圣诞树，伴随《平安夜》等 3 首治愈圣诞配乐与火漆长信，30 秒生成专属收礼短链。',
    ogTitle: '✨ 冬夜来信 · 3D 圣诞树互动贺卡',
    ogDesc: '打开专属烫金贺卡，聆听治愈圣诞八音盒，浏览挂满枝头的拍立得回忆与手写长信。',
  },
};

/**
 * 为首页（/、/en、/zh）构建干净的纯语言 TDK + Canonical + Hreflang + WebApplication JSON-LD
 */
export function buildHomeSeoHead(origin, lang, canonicalPath = '/') {
  const meta = HOME_SEO[lang === 'zh' ? 'zh' : 'en'];
  const canonicalUrl = `${origin}${canonicalPath}`;
  const webAppLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: lang === 'zh' ? '冬夜来信 · 3D 圣诞树互动贺卡' : 'Winter Letter — Interactive 3D Christmas Card',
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
    mainEntity: faqItems.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  return `<!-- __CF_SEO_HEAD_START__ -->
    <title>${esc(meta.title)}</title>
    <meta name="description" content="${esc(meta.description)}" />
    <link rel="canonical" href="${esc(canonicalUrl)}" />
    <link rel="alternate" hreflang="en" href="${esc(origin)}/en" />
    <link rel="alternate" hreflang="zh-CN" href="${esc(origin)}/zh" />
    <link rel="alternate" hreflang="x-default" href="${esc(origin)}/" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${esc(canonicalUrl)}" />
    <meta property="og:title" content="${esc(meta.ogTitle)}" />
    <meta property="og:description" content="${esc(meta.ogDesc)}" />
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
  const from = cardData?.f || (isEn ? 'Someone Special' : '好友');
  const to = cardData?.t || (isEn ? 'You' : '你');
  const headline =
    cardData?.h ||
    (isEn
      ? 'Tap to open the gilt 3D greeting card, listen to holiday music & light up the tree.'
      : '轻点打开烫金贺卡，聆听专属治愈配乐并点亮圣诞树。');

  const title = isEn
    ? `✨ ${from} sent ${to} a 3D Winter Letter`
    : `✨ ${from} 寄给 ${to} 一封 3D《冬夜来信》`;
  const pageUrl = `${origin}/c/${cardId}`;

  return `<!-- __CF_SEO_HEAD_START__ -->
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(headline)}" />
    <meta name="robots" content="noindex, nofollow" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${esc(pageUrl)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(headline)}" />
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
  const homeHref = isEn ? '/en' : '/zh';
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
      { '@type': 'ListItem', position: 1, name: isEn ? 'Winter Letter' : '冬夜来信首页', item: `${origin}${homeHref}` },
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
      display: grid;
      place-items: center;
      border: 1px solid rgba(232, 198, 139, 0.55);
      background: rgba(232, 198, 139, 0.1);
      font-size: 16px;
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
        <span class="brand-seal">❄️</span>
        <span>${isEn ? 'Winter Letter' : '冬夜来信'}</span>
      </a>
      <nav class="nav-actions" aria-label="Primary">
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
      <a href="/en">English 3D App</a>
      <a href="/zh">中文 3D 首页</a>
      <a href="/3d-christmas-card">3D Christmas Card</a>
      <a href="/online-christmas-tree">Online Photo Christmas Tree</a>
      <a href="/zh/3d-christmas-card">3D 圣诞电子贺卡</a>
      <a href="/zh/christmas-tree-album">圣诞树照片相册</a>
    </div>
    <div>© 2026 ${isEn ? 'Winter Letter · Interactive 3D Holiday Keepsakes' : '冬夜来信 · 3D 互动圣诞贺卡'}</div>
  </footer>
</body>
</html>`;
}

export function buildSitemapXml(origin) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: '/', prio: '1.0', alts: true },
    { loc: '/en', prio: '0.95', alts: true },
    { loc: '/zh', prio: '0.95', alts: true },
    ...Object.keys(SEO_PAGES).map((p) => ({ loc: p, prio: '0.85', alt: SEO_PAGES[p].altPath, lang: SEO_PAGES[p].lang })),
  ];

  const entries = urls
    .map((u) => {
      let links = '';
      if (u.alts) {
        links = `\n    <xhtml:link rel="alternate" hreflang="en" href="${esc(origin)}/en" />\n    <xhtml:link rel="alternate" hreflang="zh-CN" href="${esc(origin)}/zh" />\n    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(origin)}/" />`;
      } else if (u.alt) {
        const myLang = u.lang === 'en' ? 'en' : 'zh-CN';
        const otherLang = u.lang === 'en' ? 'zh-CN' : 'en';
        links = `\n    <xhtml:link rel="alternate" hreflang="${myLang}" href="${esc(origin)}${u.loc}" />\n    <xhtml:link rel="alternate" hreflang="${otherLang}" href="${esc(origin)}${u.alt}" />`;
      }
      return `  <url>\n    <loc>${esc(origin)}${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${u.prio}</priority>${links}\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries}\n</urlset>\n`;
}

export function buildRobotsTxt(origin) {
  return `User-agent: *\nAllow: /\nDisallow: /c/\nDisallow: /api/\nDisallow: /media/\n\nSitemap: ${origin}/sitemap.xml\n`;
}
