/**
 * 《冬夜来信 · Winter Night Letter》全站 SEO 引擎
 * - 首页（/、/en、/zh）按语言动态输出纯英文或纯中文 TDK、Canonical、Hreflang 与 WebApplication JSON-LD
 * - 7 个高转化中英文 SEO 专题内页（SSR 秒开 + FAQPage / BreadcrumbList 结构化数据 + 一键直达 3D 制卡抽屉）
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
    title: 'Interactive 3D Christmas Card Online with Music & Photos | Winter Night Letter',
    description:
      'Create and send an interactive 3D Christmas card as a shareable link. Recipients open a gilt magic book to grow a 3D tree with Polaroid photos, soothing carols & secret gift boxes.',
    badge: '3D DIGITAL E-CARD · NO APP REQUIRED',
    h1: 'Interactive 3D Christmas Card You Can Send as a Link',
    lead: 'Skip postage delays and flat static ecards. Turn your photos, personal letter, and holiday melody into an embossed 3D magic book that blooms into a glowing Christmas tree right in any browser.',
    primaryCta: { label: '✨ Create Your 3D Christmas Card', href: '/en?mode=gift&openStudio=1&tab=cover' },
    secondaryCta: { label: '👁️ Preview the 3D Magic Book', href: '/en' },
    highlights: [
      {
        icon: '📖',
        title: 'Embossed 3D Magic Book Opening',
        desc: 'Your recipient taps a leather-and-gold cover stamped with their name. Golden light streams out and grows an 8-tier 3D pine tree.',
      },
      {
        icon: '🎵',
        title: '3 Soothing Holiday Melodies',
        desc: 'Pick Crystal Music Box Jingle Bells, Starlight Harp Silent Night, or Warm Carillon—locked in for your recipient when they open the book.',
      },
      {
        icon: '📷',
        title: 'Hanging Polaroid Photo Tree',
        desc: 'Upload 3–12 personal or family photos. Each image is framed as a vintage Polaroid with handwritten captions swaying on the pine branches.',
      },
      {
        icon: '🎁',
        title: '8 Unwrappable Gift Boxes',
        desc: 'Tuck an eGift card code, custom IOU voucher, or date-locked Christmas morning capsule beneath the tree for genuine unboxing joy.',
      },
    ],
    stepsTitle: 'How to Make & Send a 3D Christmas Card in 60 Seconds',
    steps: [
      { n: '01', title: 'Pick Music, Palette & Write Your Note', desc: 'Choose from 4 luxury winter themes and 3 gentle Christmas tracks, add To/From names, and write a personal wax-seal letter.' },
      { n: '02', title: 'Hang Photos & Tuck Secret Gifts', desc: 'Upload favorite 2026 photos onto the 3D branches and optionally hide a gift card code or custom coupon in the boxes below.' },
      { n: '03', title: 'Send One Private Short Link', desc: 'Generate a clean /c/ short link for iMessage, WhatsApp, SMS, or save a 9:16 QR Story poster. Recipients open a pure, edit-free gift view.' },
    ],
    compareTitle: 'Digital 3D Magic Book vs. Paper Pop-Up & Static E-Cards',
    compareHeaders: ['Feature', 'Winter Night Letter (3D Web)', 'Physical Pop-Up Card', 'Static Image E-Card'],
    compareRows: [
      ['Instant Delivery (Last-Minute Ready)', 'Instant link via iMessage / WhatsApp', '3–7 days mail + cutoff dates', 'Instant'],
      ['Interactive 360° 3D Tree & Snow', 'Full WebGL 3D + 2D smooth fallback', 'Paper fold only', 'No'],
      ['Built-in Music Box & Soundscapes', '3 soothing Christmas classics', 'Rare / battery dies', 'No'],
      ['Personal Photos & Secret Gift Boxes', 'Up to 12 Polaroids + 8 gift boxes', 'Manual print & glue', 'Limited'],
      ['Recipient App / Sign-Up Needed', 'Zero login, opens in any browser', 'N/A', 'Often requires account'],
    ],
    faqs: [
      {
        q: 'Do my friends or family need to download an app to open my 3D Christmas card?',
        a: 'No. Every Winter Night Letter runs directly inside Safari, Chrome, Edge, WeChat, and WhatsApp in-app browsers with zero app install or account sign-up.',
      },
      {
        q: 'Will the recipient see editing buttons or change my chosen music?',
        a: 'No. Your shared /c/ recipient link opens a pure, distraction-free unboxing mode. All studio editors, theme switchers, and track controls are automatically hidden so they experience the exact card you crafted.',
      },
      {
        q: 'Can I send this as a last-minute digital Christmas gift on Dec 24 or Dec 25?',
        a: 'Yes! Because there is no printing or postal shipping, you can personalize a photo tree and hide a digital gift card inside Box #1 in under two minutes—even on Christmas morning.',
      },
      {
        q: 'Does it work on older smartphones without strong GPU support?',
        a: 'Yes. The engine automatically detects device performance and includes a hand-painted 2D Canvas fallback renderer so every gift box, Polaroid, and snowfall effect stays smooth.',
      },
    ],
  },

  '/deco-my-tree-alternative': {
    lang: 'en',
    altPath: '/zh/friend-wish-tree',
    title: 'Best 3D Deco My Tree Alternative (2026) — Free Online Christmas Tree, Zero Login',
    description:
      'Looking for a 3D Deco My Tree alternative in your browser? Plant a rotatable 3D Christmas tree in 10 seconds, share one link or 9:16 IG Story poster, and let friends hang wishes with zero login.',
    badge: '2026 VIRAL 3D WISH TREE · ZERO APP OR LOGIN',
    h1: 'A True 3D Deco My Tree Alternative That Runs Right in Your Browser',
    lead: 'Upgrade from flat 2D trees and forced app downloads. Plant a volumetric 3D magic-book Christmas tree, share your link on Instagram Stories or group chats, and collect signed or Secret Santa wishes from friends worldwide.',
    primaryCta: { label: '🎄 Plant My Free 3D Wish Tree', href: '/en?mode=coop&openStudio=1&tab=cover' },
    secondaryCta: { label: '🎁 Or Send a 1v1 Gift Card', href: '/3d-christmas-card' },
    highlights: [
      {
        icon: '🌲',
        title: 'True 360° Interactive 3D Tree',
        desc: 'Orbit a lush, snow-dusted 8-tier 3D pine tree under northern aurora skies—complete with fireworks, snowfall, and starlight bursts.',
      },
      {
        icon: '🔓',
        title: 'Zero Login & Zero App Download',
        desc: 'Friends tap your link from Instagram Stories, TikTok bio, WhatsApp, or Discord, pick an ornament, and leave a wish in 15 seconds.',
      },
      {
        icon: '🖼️',
        title: 'Built-In 9:16 IG / TikTok Story Poster',
        desc: 'Export a gold-framed 1080×1920 vertical poster with a live snapshot of your 3D tree and a scannable QR code ready for Stories.',
      },
      {
        icon: '⏳',
        title: 'Optional Dec 25 / New Year Time Lock',
        desc: 'Keep your special holiday capsule sealed until Christmas Eve, Christmas Morning, or New Year 2027 in your local timezone.',
      },
    ],
    stepsTitle: 'How to Start Your Group 3D Christmas Tree in 3 Steps',
    steps: [
      { n: '01', title: 'Name Your 2026 Tree & Pick a Melody', desc: 'Switch to "1vN Group Wish Tree", choose from 4 winter color themes and 3 gentle carols, then tap Seal & Create Link.' },
      { n: '02', title: 'Share Your Link or 9:16 QR Poster', desc: 'Post your short link in group chats, Slack, Discord, or share the 9:16 vertical poster to Instagram Stories with a Link Sticker.' },
      { n: '03', title: 'Collect Ornaments & Unwrap Together', desc: 'Every friend note syncs straight to your tree wish wall and gift boxes. Friends can also plant their own 3D tree in one tap.' },
    ],
    compareTitle: 'Winter Night Letter 3D vs. Classic 2D / App-Based Tree Sites',
    compareHeaders: ['Capability', 'Winter Night Letter (3D)', 'Classic 2D Tree Sites', 'App-Only Tree Apps'],
    compareRows: [
      ['3D Magic Book & Rotatable Pine Tree', 'Yes (360° WebGL + 2D fallback)', 'Flat 2D illustration', 'Mostly 2D'],
      ['Friend Sign-Up or App Install Required', 'None (100% browser)', 'Often requires login', 'Requires App Store install'],
      ['Soothing Built-In Christmas Music', '3 synthesized classics', 'Silent', 'Limited / Ad-heavy'],
      ['Upload Real Polaroid Photos to Tree', 'Yes (up to 12 photos)', 'No', 'No'],
      ['Export 9:16 HD QR Story Poster', 'Built-in 1080×1920 PNG', 'Manual screenshot', 'Watermarked'],
    ],
    faqs: [
      {
        q: 'Do my friends need an account to hang an ornament on my tree?',
        a: 'No! Anyone with your link can choose one of 6 festive ornaments, enter their name (or stay anonymous as Secret Santa), and hang a message immediately.',
      },
      {
        q: 'How is this different from Deco My Tree or Color My Tree?',
        a: 'Instead of a flat 2D graphic or an app download wall, Winter Night Letter opens as a 3D embossed leather magic book that grows a glowing 3D pine tree with music, snowfall, Polaroid photos, and unwrappable gift boxes.',
      },
      {
        q: 'Can I use this for remote office teams or Discord communities?',
        a: 'Yes! Because zero login is required, remote teams drop one link in Slack or Microsoft Teams so coworkers can hang holiday messages and unwrap them together during a year-end call.',
      },
      {
        q: 'How do I share my tree on Instagram Stories or TikTok?',
        a: 'After sealing your tree, click "Save 9:16 Story Poster" to download a vertical 1080×1920 gold-framed card with your live 3D tree and scannable QR code.',
      },
    ],
  },

  '/digital-gift-card-wrapper': {
    lang: 'en',
    altPath: '/zh/christmas-tree-album',
    title: 'Digital Gift Card Wrapper Online — Wrap Amazon, Starbucks & eGift Cards in 3D',
    description:
      'Make an Amazon, Starbucks, Steam, or Apple eGift card feel magical! Hide your digital gift code & custom IOU coupon inside 3D gift boxes under a glowing Christmas tree.',
    badge: 'LAST-MINUTE DIGITAL GIFT WRAPPER · 2026',
    h1: 'Turn Any Plain eGift Card Code Into a Magical 3D Unboxing Experience',
    lead: 'Sending a raw Amazon or Starbucks code over text feels rushed. Wrap your digital gift card inside a glowing 3D magic book—your recipient opens the cover, listens to Silent Night, browses your photos, and taps Gift Box #1 to reveal & copy their gift code.',
    primaryCta: { label: '🎁 Wrap an eGift Card Now', href: '/en?mode=gift&openStudio=1&tab=gifts' },
    secondaryCta: { label: '📖 See Full 3D Card Features', href: '/3d-christmas-card' },
    highlights: [
      {
        icon: '💳',
        title: 'Works With Every Brand eGift Card',
        desc: 'Paste redemption codes or claim URLs for Amazon, Starbucks, Apple, Sephora, Steam, Roblox, Airbnb, or Uber Eats directly into Box #1.',
      },
      {
        icon: '🎟️',
        title: 'Official Stampable IOU Coupons',
        desc: 'No store card needed? Create a homemade dinner voucher, coffee delivery pass, or movie-night pick inside Box #2 that stamps "CLAIMED" on tap.',
      },
      {
        icon: '🔒',
        title: 'Christmas Morning Countdown Seal',
        desc: 'Send your link early and seal Box #3 until Dec 25 at 8:00 AM (local time) so the anticipation builds like real wrapped presents.',
      },
      {
        icon: '💌',
        title: 'Paired With a Wax-Seal Personal Letter',
        desc: 'Combine the practicality of an eGift card with the heartfelt emotion of a parchment letter and 12 hanging Polaroid memories.',
      },
    ],
    stepsTitle: 'How to Wrap a Digital Gift Card Online in 3 Simple Steps',
    steps: [
      { n: '01', title: 'Buy Your eGift Card Anywhere', desc: 'Get your digital claim code or gift URL from Amazon, Starbucks, Steam, or any retailer as usual.' },
      { n: '02', title: 'Tuck It Into Gift Box #1', desc: 'Open our 3D Gift Boxes tab, enter a fun title (e.g., "$25 Holiday Coffee Treat"), paste the code/link, and add a personal letter.' },
      { n: '03', title: 'Share the Private Unboxing Link', desc: 'Send the generated short link by text or email. Your recipient taps the gift box under the 3D tree and copies their code in one tap.' },
    ],
    compareTitle: 'Why Wrap Your Digital Gift Card in 3D?',
    compareHeaders: ['Experience', '3D Magic Book Wrapper', 'Plain Text / Email Code'],
    compareRows: [
      ['Emotional Unboxing Ritual', 'Embossed book + 3D tree + music + fireworks', 'Cold text string'],
      ['Supports Photos & Long Letter', '12 hanging Polaroids + parchment letter', 'None'],
      ['One-Tap Code Copy & Claim Link', 'Dedicated gold-dashed code card', 'Easy to lose in chat'],
      ['Time-Lock Until Christmas Morning', 'Built-in live countdown timer', 'Immediate spoiler'],
    ],
    faqs: [
      {
        q: 'Do you sell Amazon or Starbucks gift cards directly?',
        a: 'No—Winter Night Letter is a pure interactive 3D presentation wrapper. You purchase your eGift card from your preferred official store and simply paste the claim code or link into Gift Box #1.',
      },
      {
        q: 'Are private gift card links indexed on Google?',
        a: 'No. Every generated /c/ recipient link uses an unguessable random ID and explicitly sends a "noindex, nofollow" robots directive so private gifts never appear in search results.',
      },
      {
        q: 'What if I want to give a non-monetary experience gift?',
        a: 'Box #2 includes customizable IOU coupons (such as a homemade dinner night, weekend getaway pass, or movie-night pick) that recipients can stamp and screenshot.',
      },
    ],
  },

  '/online-christmas-tree': {
    lang: 'en',
    altPath: '/zh/christmas-tree-album',
    title: 'Virtual 3D Christmas Tree Online — Hanging Photo Album & Family Holiday Card',
    description:
      'Build a virtual 3D Christmas tree online decorated with up to 12 real family & couple Polaroid photos, glowing fairy lights, snow effects, and soothing holiday music.',
    badge: '3D VIRTUAL PHOTO TREE · FAMILY & COUPLES',
    h1: 'Build a Virtual 3D Christmas Tree Decorated With Your Real Photos',
    lead: 'Turn your favorite 2026 family trips, couple milestones, or pet snapshots into a glowing 3D memory tree. Every photo hangs like a vintage Polaroid print with custom handwritten captions—shareable with relatives across the world via one link.',
    primaryCta: { label: '📷 Upload Photos & Build Your Tree', href: '/en?mode=gift&openStudio=1&tab=photos' },
    secondaryCta: { label: '🎄 Try Group Friend-Wish Mode', href: '/deco-my-tree-alternative' },
    highlights: [
      {
        icon: '🖼️',
        title: 'Up to 12 Real Polaroids on Pine Branches',
        desc: 'Photos automatically compress to crisp lightweight WebP in your browser so relatives on mobile data load the entire tree in seconds.',
      },
      {
        icon: '✍️',
        title: 'Handwritten Caption Under Every Memory',
        desc: 'Add dates, places, or inside jokes below each Polaroid. Recipients tap any photo on the tree to zoom in and swipe through your year.',
      },
      {
        icon: '🎨',
        title: '4 Designer Winter Color Palettes',
        desc: 'Switch effortlessly between Crimson & Gold, Frosted Silver, Rose Gold Dream, and Northern Aurora to match your holiday photos.',
      },
      {
        icon: '✨',
        title: 'Interactive Snow, Fireworks & Starlight',
        desc: 'Grandparents, kids, and friends can spin the tree 360°, tap the star topper, and trigger fireworks, snowstorms, and floating hearts.',
      },
    ],
    stepsTitle: 'Create Your 2026 Family Photo Tree in Minutes',
    steps: [
      { n: '01', title: 'Select 3–12 Favorite Photos', desc: 'Pick portraits, vacation memories, or pet photos straight from your phone or computer.' },
      { n: '02', title: 'Add Captions & Family Greeting', desc: 'Label each Polaroid, choose Silent Night or Jingle Bells, and write your year-end family letter.' },
      { n: '03', title: 'Send One Link to Everyone', desc: 'Share the clean /c/ link in your family WhatsApp group, email newsletter, or print the QR code onto a holiday postcard.' },
    ],
    compareTitle: 'Built for Long-Distance Couples & Global Families',
    compareHeaders: ['Scenario', 'How Winter Night Letter Helps'],
    compareRows: [
      ['Long-Distance Couples', 'Hang 12 shared memories from the year + hide a surprise date voucher in Box #2.'],
      ['Annual Family Recap Card', 'Send one glowing 3D photo tree link to relatives abroad with zero international postage.'],
      ['Best Friends & Roommates', 'Combine funny snapshots with 2027 fortune gift boxes and a coffee eGift code.'],
    ],
    faqs: [
      {
        q: 'How many photos can I hang on the virtual 3D Christmas tree?',
        a: 'You can upload 3 to 12 photos (and up to 16 in cloud sync), and each photo is automatically arranged around the outer pine tips without overlapping.',
      },
      {
        q: 'Will uploading high-resolution iPhone photos make the card slow to open?',
        a: 'No. Before saving, the studio resizes and compresses each image into a crisp ~50KB WebP cached on Cloudflare’s global edge network so recipients load it fast on any connection.',
      },
      {
        q: 'Can I keep the default winter illustrations if I do not have photos ready?',
        a: 'Yes! Twelve original vintage winter woodcut illustrations (Alpine Post, Aurora Night, Warm Cocoa, etc.) are built in and look gorgeous out of the box.',
      },
    ],
  },

  '/zh/3d-christmas-card': {
    lang: 'zh',
    altPath: '/3d-christmas-card',
    title: '3D 圣诞节电子贺卡在线制作 — 冬夜来信动态音乐盲盒贺卡',
    description:
      '冬夜来信 3D 圣诞节电子贺卡：点击鎏金魔法书生长出挂满回忆照片的 3D 圣诞树，内置《平安夜》星空竖琴等 3 首治愈圣诞名曲与树下惊喜盲盒，一键生成专属微信收礼短链。',
    badge: '冬夜来信 · 3D 魔法书互动贺卡',
    h1: '发给重要之人的 3D 圣诞节电子贺卡：翻开魔法书，点亮专属圣诞树',
    lead: '告别千篇一律的微信群发文字和静态贺图。用 1 分钟把你们的合照、亲笔长信、治愈圣诞配乐和树下惊喜口令装进一本压印着对方名字的 3D 鎏金魔法书，发条链接即可让对方亲手拆开浪漫仪式感。',
    primaryCta: { label: '✨ 立即免费定制 3D 贺卡', href: '/zh?mode=gift&openStudio=1&tab=cover' },
    secondaryCta: { label: '👁️ 先体验 3D 魔法书动效', href: '/zh' },
    highlights: [
      {
        icon: '📖',
        title: '专属姓名烫金魔法书开箱',
        desc: '输入对方昵称，3D 复古皮质书封自动实时压印「致 某某 · 冬夜亲启」鎏金铭牌，配立体黄铜书扣，点开书页金色星尘升空长出圣诞树。',
      },
      {
        icon: '🎵',
        title: '3 首柔和治愈圣诞名曲随心选',
        desc: '内置《铃儿响叮当》水晶八音盒、《平安夜》星空竖琴、《圣诞颂歌》暖冬钟琴，送卡人试听选定后，收礼人翻书自动响起。',
      },
      {
        icon: '🎁',
        title: '树下 8 个惊喜盲盒藏真实心意',
        desc: '1 号礼盒藏微信红包/奶茶免单口令，2 号礼盒发「周末大餐/无条件和好」盖章特权券，3 号礼盒支持平安夜或跨年零点定时解锁！',
      },
      {
        icon: '🔒',
        title: '送礼端与收礼端 100% 纯净分离',
        desc: '你发给对方的 /c/ 专属短链会自动隐藏所有编辑按钮、配色盘和切歌按钮，确保对方看到的是一场毫无打扰的私人礼物秀。',
      },
    ],
    stepsTitle: '30 秒制作你的专属 3D 圣诞电子贺卡',
    steps: [
      { n: '01', title: '选配乐、配色并写下亲笔信', desc: '挑选 4 套高定冬夜配色与 3 首治愈圣诞配乐，填写收发件人昵称，套用或自写复古火漆羊皮信。' },
      { n: '02', title: '挂上回忆拍立得与藏好盲盒', desc: '上传 3～12 张情侣/闺蜜/家人合照挂上松枝，再往树下礼盒塞入奶茶口令、承诺兑换券或定时悄悄话。' },
      { n: '03', title: '一键封存发微信或存海报', desc: '生成专属云端短链发给微信好友，也可一键导出 9:16 带二维码的烫金纪念海报发朋友圈或小红书。' },
    ],
    compareTitle: '为什么异地恋与年轻人都在用《冬夜来信》？',
    compareHeaders: ['对比维度', '冬夜来信 3D 魔法书', '普通微信文字 / 静态贺卡图'],
    compareRows: [
      ['开箱仪式感', '专属烫金书封 + 9秒生长 3D 树 + 落雪烟花', '一眼滑过，缺乏惊喜'],
      ['氛围配乐', '3 首柔和八音盒/竖琴/钟琴名曲自动响起', '无声'],
      ['送礼延展性', '可藏红包口令、奶茶码、承诺兑换券与时间锁', '只能干巴巴发转账'],
      ['手机兼容性', '免下载免登录，WebGL 3D + 2D 兼容平滑渲染', '单调无交互'],
    ],
    faqs: [
      {
        q: '对方在微信里点开链接需要下载 App 或注册账号吗？',
        a: '完全不需要。生成专属 /c/ 短链后直接发给微信好友，对方点击即可在浏览器中直接翻开魔法书、听音乐、看照片和拆礼盒。',
      },
      {
        q: '送礼人和收礼人看到的页面一样吗？',
        a: '不一样。送礼人在首页拥有完整的定制工作台（选音乐、换配色、传照片、塞盲盒）；收礼人点开专属短链后，所有编辑控件都会自动隐藏，只保留纯净的拆信体验以及底部的「制作同款送朋友」回赠入口。',
      },
      {
        q: '可以提前做好贺卡，等到平安夜再让对方拆开秘密吗？',
        a: '可以！在「3. 树下藏盲盒」中可将 3 号时间胶囊礼盒锁定至 12 月 24 日 20:00（平安夜）、12 月 25 日 08:00 或 2027 跨年零点，未到时间前会显示精致倒计时悬念。',
      },
      {
        q: '隐私安全吗？别人能在搜索引擎搜到我做的贺卡吗？',
        a: '安全。每张贺卡都分配 8 位随机短码，并且所有 /c/ 收礼页面均强制输出 noindex 禁止搜索引擎收录，只属于你和收礼人。',
      },
    ],
  },

  '/zh/christmas-tree-album': {
    lang: 'zh',
    altPath: '/online-christmas-tree',
    title: '可以挂照片的 3D 电子圣诞树网页 — 圣诞树照片相册与盲盒藏口令',
    description:
      '在线制作可以挂真实照片的 3D 电子圣诞树网页！支持上传 12 张情侣/闺蜜/全家福合照自动生成复古拍立得挂满树枝，逐张手写配文并在树下礼盒藏红包奶茶口令。',
    badge: '3D 圣诞树照片相册 · 异地恋仪式感',
    h1: '把一整年的合照挂上 3D 电子圣诞树：手机里的冬夜回忆相册',
    lead: '不需要懂代码，也不用买昂贵的外壳。上传 3～12 张珍藏照片，系统自动为你装裱复古拍立得白边并按真实松枝错落悬挂，每张都能放大细看手写故事，再配合树下盲盒藏一份奶茶或红包惊喜。',
    primaryCta: { label: '📷 上传照片挂上 3D 圣诞树', href: '/zh?mode=gift&openStudio=1&tab=photos' },
    secondaryCta: { label: '🎁 往树下礼盒藏红包口令', href: '/zh?mode=gift&openStudio=1&tab=gifts' },
    highlights: [
      {
        icon: '📸',
        title: '自动拍立得相纸装裱与物理摆动',
        desc: '上传任意比例的生活照，自动裁切复古木夹拍立得白边，挂在 3D 圣诞树外侧松枝上随微风轻摆，点击任意一张即可拉近放大浏览。',
      },
      {
        icon: '✍️',
        title: '每张照片都能写一句专属手写配文',
        desc: '记录拍照的日期、城市或只有你们懂的小梗，翻看相册就像重温一整年的高光电影。',
      },
      {
        icon: '⚡',
        title: '云端智能 WebP 瘦身，跨手机秒加载',
        desc: '封存时自动在本地将照片压缩为超清轻量的 WebP 存入云端边缘节点，发给异地对象或海外亲友点开瞬间流畅加载。',
      },
      {
        icon: '🧋',
        title: '拍照相册 + 盲盒口令双重惊喜',
        desc: '看完 12 张拍立得还不够？引导对方点击树下礼盒，拆出提前藏好的热奶茶免单口令、红包暗号或「无条件和好兑换券」。',
      },
    ],
    stepsTitle: '3 步打造你的专属 3D 圣诞树照片相册',
    steps: [
      { n: '01', title: '从手机相册多选 3～12 张合照', desc: '进入定制抽屉第 2 步「拍立得照片」，一次性批量选择你们今年最喜欢的照片。' },
      { n: '02', title: '逐张写下手写故事并挑选配色', desc: '为每张拍立得底部写一句温暖短句，搭配「经典红绿金」或「粉金梦幻」主题色与《平安夜》竖琴曲。' },
      { n: '03', title: '封存生成专属云端短链送出', desc: '点击封存后照片自动同步云端，复制短链接发给 Ta，对方点开魔法书即见挂满回忆的圣诞树！' },
    ],
    compareTitle: '适用场景推荐',
    compareHeaders: ['送礼对象', '推荐玩法搭配'],
    compareRows: [
      ['异地恋情侣', '上传 12 张见面合照 + 《平安夜》竖琴曲 + 2 号礼盒放「周末大餐/随时见面兑换券」'],
      ['闺蜜 / 死党', '上传搞笑合照与旅行照 + 「粉金梦幻」配色 + 1 号礼盒藏双杯奶茶口令'],
      ['家人 / 宝宝成长记录', '精选 2026 年度全家福挂满树枝，一条短链发家族群大家都能 360° 赏树看图'],
    ],
    faqs: [
      {
        q: '上传的真机照片发给别人后，别人真的能看到吗？',
        a: '可以！站点已接通云端短链存储，点击「封存生成收礼链接」时会自动把你上传的照片压缩上传并绑定到专属 /c/ 短码，任何手机点开都能看到完整高清合照。',
      },
      {
        q: '如果我暂时不想传照片，可以直接送吗？',
        a: '当然可以。系统内置 12 张原创复古冬日版画插画（雪山来信、极光之夜、一杯热可可等），不传照片也自带高级绘本美感。',
      },
      {
        q: '圣诞节过后这棵回忆相册树还能用吗？',
        a: '完全可以！跨年、纪念日、生日时同样适合把年度照片挂上树，换上「极光流金」或「冰雪蓝银」配色写上 2027 祝福照样惊艳。',
      },
    ],
  },

  '/zh/friend-wish-tree': {
    lang: 'zh',
    altPath: '/deco-my-tree-alternative',
    title: '线上圣诞树挂祝福网页 — 3D 好友共创圣诞树，免登录发朋友圈收匿名留言',
    description:
      '2026 免费 3D 线上圣诞树挂祝福网页！一键种下属于你的 3D 圣诞树，生成 9:16 二维码海报发朋友圈/微信群，好友免登录选挂件写匿名或署名祝福，一起点亮冬夜圣诞树。',
    badge: '1vN 好友共创树 · 朋友圈爆款玩法',
    h1: '种一棵你的 2026 线上 3D 圣诞树，邀请朋友圈好友来挂祝福吧！',
    lead: '比普通 2D 挂树更震撼的 3D 升级玩法！10 秒钟免费种下一棵自带极光雪景和八音盒的 3D 圣诞树，发链接或 9:16 扫码海报到朋友圈和微信群，好友免注册就能挑一枚挂件写下署名或「神秘圣诞老人」悄悄话。',
    primaryCta: { label: '🎄 10 秒免费种一棵我的 3D 树', href: '/zh?mode=coop&openStudio=1&tab=cover' },
    secondaryCta: { label: '💝 或做 1v1 专属情侣盲盒贺卡', href: '/zh/3d-christmas-card' },
    highlights: [
      {
        icon: '🌟',
        title: '6 款精致圣诞挂件 + 匿名神秘圣诞老人',
        desc: '好友可选择初雪晶星、驯鹿金铃、暖心姜饼、许愿暖烛等挂件，留空署名即自动化身「神秘圣诞老人」制造悬念。',
      },
      {
        icon: '🖼️',
        title: '一键导出 9:16 朋友圈/小红书专属扫码海报',
        desc: '系统实时截取你的 3D 圣诞树画面，自动排版烫金边框与可长按识别的专属二维码，发朋友圈直接拉人来挂祝福。',
      },
      {
        icon: '☁️',
        title: '好友留言实时云端同步，越挂越热闹',
        desc: '每一位朋友写下的祝福都会立刻同步到你的「祝福墙」与树下盲盒中，点开礼盒拆开好友们的暖心留言与烟花特效。',
      },
      {
        icon: '🔁',
        title: '好友挂完一键种同款，互相回挂不停歇',
        desc: '朋友挂完祝福点亮烟花后，可以直接点击「种一棵我的 3D 圣诞树」，轻松在班级群、宿舍群、闺蜜群和公司群玩起来。',
      },
    ],
    stepsTitle: '怎么在朋友圈/群聊发起 3D 圣诞树挂祝福？',
    steps: [
      { n: '01', title: '切到「1vN 好友共创树」填上名字', desc: '挑一套喜欢的主题色和圣诞配乐，点击「封存生成收礼链接」即可拥有你的 2026 专属树。' },
      { n: '02', title: '保存 9:16 二维码海报发朋友圈', desc: '在封存弹窗点「存朋友圈/IG 扫码海报」，配文“我的 2026 3D 圣诞树还空着，快来帮我挂一枚匿名祝福吧！”' },
      { n: '03', title: '实时查看祝福墙与拆树下盲盒', desc: '随时点回自己的树链，看树上新增的好友祝福数量，逐个拆开大家留下的温暖悄悄话。' },
    ],
    compareTitle: '3D 好友共创树 vs. 传统 2D 挂树小程序',
    compareHeaders: ['体验对比', '冬夜来信 3D 共创树', '传统 2D 挂树网页'],
    compareRows: [
      ['视觉表现', '360° 立体 3D 松树 + 魔法书翻开 + 极光木屋', '平面贴图，千篇一律'],
      ['参与门槛', '微信/浏览器点开即挂，零登录零下载', '常弹强制登录或看广告'],
      ['朋友圈传播物料', '内置 1080×1920 烫金扫码海报生成', '需要手动拼图截屏'],
      ['互动彩蛋', '烟花/大雪/爱心粒子 + 2027 暴富上上签', '仅文字列表'],
    ],
    faqs: [
      {
        q: '好友来我的树上挂祝福需要注册或登录吗？',
        a: '不需要！好友点开你的链接或扫海报二维码后，直接点底部「挂上祝福」，选个挂件写一句话就能立刻挂上树，全程不到 15 秒。',
      },
      {
        q: '怎么在不能发链接的朋友圈里邀请大家？',
        a: '种完树后在分享弹窗里点击「存朋友圈/IG 扫码海报」，系统会自动合成一张带专属二维码的 9:16 竖版高清图，直接发朋友圈大家长按扫码就能来挂祝福！',
      },
      {
        q: '可以同时挂真机照片和收好友祝福吗？',
        a: '可以！你可以在创建共创树时先挂上几张今年的年度合照，再把树发给朋友一起收集祝福，变成一棵既好看又温暖的 2026 记忆树。',
      },
    ],
  },
};

export const HOME_SEO = {
  en: {
    langAttr: 'en',
    title: 'Interactive 3D Christmas Card & Virtual Tree Online | Winter Night Letter',
    description:
      'Create an interactive 3D Christmas card with music, hanging Polaroid photos & unwrappable secret gift boxes—or plant a free 3D Deco My Tree alternative to collect wishes from friends. Zero login.',
    ogTitle: '✨ Winter Night Letter — Interactive 3D Christmas Card & Magic Book',
    ogDesc:
      'Open the gilt 3D magic book to grow a glowing Christmas tree with Polaroid memories, soothing carols & secret gifts.',
  },
  zh: {
    langAttr: 'zh-CN',
    title: '冬夜来信 · 3D 圣诞树魔法书互动电子贺卡 | 挂照片、选配乐、拆惊喜盲盒',
    description:
      '在线定制《冬夜来信》3D 圣诞节电子贺卡与好友共创圣诞树：翻开烫金魔法书生长挂满拍立得合照的 3D 圣诞树，伴随《平安夜》等 3 首治愈圣诞配乐，在树下礼盒藏入红包奶茶口令与承诺兑换券。',
    ogTitle: '✨ 冬夜来信 · 3D 圣诞树魔法书互动贺卡',
    ogDesc: '翻开专属烫金魔法书，聆听治愈圣诞八音盒，浏览挂满枝头的拍立得回忆并拆开树下惊喜盲盒。',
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
    name: lang === 'zh' ? '冬夜来信 · 3D 圣诞树魔法书互动贺卡' : 'Winter Night Letter — Interactive 3D Christmas Card',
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
      ? 'Tap to open the gilt 3D magic book, listen to holiday music & unwrap secret gifts.'
      : '轻点翻开鎏金魔法书，聆听专属治愈配乐并拆开树下惊喜盲盒。');

  const title = isEn
    ? `✨ ${from} sent ${to} a 3D Winter Night Letter`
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
 * 渲染高定冬夜风格的 SSR SEO 专题落地内页（零前端 JS 阻塞，Google/百度秒抓取）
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
      { '@type': 'ListItem', position: 1, name: isEn ? 'Winter Night Letter' : '冬夜来信首页', item: `${origin}${homeHref}` },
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
        <span>${isEn ? 'Winter Night Letter' : '冬夜来信'}</span>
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
      <h2>${isEn ? 'More 3D Holiday Guides & Templates' : '更多 3D 冬夜专题与玩法'}</h2>
      <div class="rel-grid">${relatedHtml}</div>
    </section>

    <div class="cta-banner">
      <h2>${isEn ? 'Ready to Light Up Someone’s Winter Night?' : '现在就为重要的人点亮一棵 3D 圣诞树'}</h2>
      <p>${isEn ? 'No download, no sign-up. Personalize your embossed 3D magic book with music, Polaroids & secret gifts in 60 seconds.' : '无需下载、无需注册。1 分钟选好配乐、挂满合照并生成纯净收礼短链，让今年圣诞节更有温度。'}</p>
      <a class="btn btn-primary" href="${page.primaryCta.href}">${esc(page.primaryCta.label)}</a>
    </div>
  </main>

  <footer>
    <div class="foot-links">
      <a href="/en">English 3D App</a>
      <a href="/zh">中文 3D 首页</a>
      <a href="/3d-christmas-card">3D Christmas Card</a>
      <a href="/deco-my-tree-alternative">Deco My Tree Alternative</a>
      <a href="/digital-gift-card-wrapper">Digital Gift Card Wrapper</a>
      <a href="/online-christmas-tree">Online Christmas Tree</a>
      <a href="/zh/3d-christmas-card">3D 圣诞电子贺卡</a>
      <a href="/zh/christmas-tree-album">圣诞树照片相册</a>
      <a href="/zh/friend-wish-tree">线上圣诞树挂祝福</a>
    </div>
    <div>© 2026 ${isEn ? 'Winter Night Letter · Interactive 3D Holiday Keepsakes' : '冬夜来信 · 3D 魔法书互动贺卡'}</div>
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
