/**
 * 首页静态壳（public/index.html）的服务端语言本地化
 *
 * 约定：public/index.html 的静态正文默认是【英文】——不执行 JS 抓取源码时，
 * https://yayble.com/ 就是完整英文（H1 / 按钮 / 步骤 / 亮点 / FAQ / 页脚 / 内链文字）。
 * 中文首页（/zh）与中文贺卡收礼页（/c/:id 且卡片语言为 zh）由 Worker 在服务端
 * 按下方词表把英文静态文案换回中文，保证中文页源码同样是纯中文。
 *
 * 词表只在 <script>/<style> 之外的区域生效，不会误伤内联 JS/CSS。
 * 每一项为 [en, zh]；匹配按 en 长度倒序执行，避免短词先命中破坏长句。
 * 新增/修改首页静态文案时，这里与 index.html 必须同步。
 */

export const HOME_MARKUP_I18N = [
  // ── 顶栏与舞台 ──
  ['Gilt greeting card and 3D Christmas tree interactive scene', '烫金贺卡与三维圣诞树互动场景'],
  ['Yayble — Back to home', '悦笺 — 回到首页'],
  ['title="Back to home"', 'title="回到首页"'],
  ['aria-label="Yayble · 3D Christmas Card">Yayble</h1>', 'aria-label="悦笺 · 3D 圣诞树互动贺卡">悦笺</h1>'],
  ['title="Edit your card"', 'title="编辑定制贺卡"'],
  ['>Customize</span>', '>定制送礼</span>'],
  ['title="Preview what the recipient actually sees on their phone"', 'title="查看收礼人手机上真实看到的纯净效果"'],
  ['>👁️ Recipient View</span>', '>👁️ 收礼人视角</span>'],
  ['title="Holiday Guides"', 'title="专题玩法 / Holiday Guides"'],
  ['>❄ Guides</button>', '>❄ 专题</button>'],
  ['title="Switch language">中文</button>', 'title="Switch Language / 切换中英文">EN</button>'],
  ['aria-label="Album style"', 'aria-label="相册风格"'],
  ['title="Crimson &amp; Gold" aria-label="Crimson &amp; Gold"', 'title="经典红绿金" aria-label="经典红绿金"'],
  ['title="Frosted Silver" aria-label="Frosted Silver"', 'title="冰雪蓝银" aria-label="冰雪蓝银"'],
  ['title="Rose Gold Dream" aria-label="Rose Gold Dream"', 'title="粉金梦幻" aria-label="粉金梦幻"'],
  ['title="Northern Aurora" aria-label="Northern Aurora"', 'title="极光流金" aria-label="极光流金"'],
  ['title="Switch holiday melody" aria-label="Switch background music">Jingle Bells', 'title="切换圣诞背景名曲" aria-label="切换背景音乐">铃儿响叮当'],
  ['title="Toggle music" aria-label="Toggle music"', 'title="音乐开关" aria-label="音乐开关"'],
  ['title="How it works" aria-label="How it works"', 'title="玩法指南" aria-label="玩法指南"'],
  ['Tap the gilt greeting card to open your private winter wish', '轻点烫金贺卡，开启专属冬日祝福'],
  ['✦ For Someone Special · Open Tonight ✦', '✦ 致 特别的你 · 冬日亲启 ✦'],
  ['A Private Yayble Card from Someone Special · Tap to Play Music', '来自 悦笺 · 打开贺卡点亮圣诞树'],
  ['✨ 1 person has lit this letter', '✨ 已有 1 人点亮这封来信'],

  // ── 首屏 ──
  ['aria-label="About Yayble"', 'aria-label="悦笺玩法介绍"'],
  ['aria-label="Hero preview"', 'aria-label="首屏体验"'],
  ['aria-label="Tap to open the card preview"', 'aria-label="轻点打开贺卡预览"'],
  ['❄ Christmas Season · Winter Night Letters', '❄ 圣诞季 · 冬夜来信'],
  ['Send a Glowing 3D Gilt Greeting Card', '送一张会发光的 3D 烫金贺卡'],
  ['No sign-up, no app. Write a wish, add a few photos, pick a holiday melody and get a shareable link in 30 seconds. When they open the card, golden dust rises and a Polaroid-filled 3D Christmas tree lights up — they can even send one back.', '免登录、免下载。写下祝福、传几张合照、选一首圣诞名曲，30 秒生成一条收礼短链；Ta 点开贺卡，金尘升起，挂满拍立得的 3D 圣诞树亮起，还能一键回赠。'],
  ['✨ Create My Card Now', '✨ 立即定制我的贺卡'],
  ['👁️ See Recipient View', '👁️ 体验收礼人视角'],
  ['No sign-up · Free to create · Tap the card to open', '免登录 · 免费定制 · 轻点贺卡即可打开'],
  ['Scroll to see how it works ↓', '下滑看玩法 ↓'],
  ['aria-label="Scroll to see how it works"', 'aria-label="下滑看玩法"'],
  ['>Scroll to see how it works</span>', '>下滑看玩法</span>'],

  // ── 三步玩法 ──
  ['Three steps to a card worth keeping', '三步，做一张会被收藏的贺卡'],
  ['No account, no app download — everything happens in your browser.', '不用注册、不用下载 App，全程在浏览器里完成。'],
  ['how-step1-en.webp', 'how-step1-zh.webp'],
  ['how-step2-en.webp', 'how-step2-zh.webp'],
  ['how-step3-en.webp', 'how-step3-zh.webp'],
  ['aria-label="View a larger image of the studio editor"', 'aria-label="查看定制界面大图"'],
  ['Real studio editor: recipient name, greeting and photos', '真实定制界面：填写收件人昵称、祝福语并挂上照片'],
  ['Write a wish, add photos', '写下祝福，挂上照片'],
  ['Enter their name and main greeting, upload 3–12 photos, then pick a melody and palette. Add a wax-seal letter if you want to say more.', '填收件人昵称和主祝福语，上传 3–12 张合照，再挑一首圣诞名曲与配色；想更郑重，可以附一封火漆长信。'],
  ['>About 30 seconds<', '>约 30 秒<'],
  ['aria-label="View a larger image of the share dialog"', 'aria-label="查看封存分享弹窗大图"'],
  ['Real share dialog: gift link, QR code and share buttons', '真实封存结果：专属收礼短链、二维码与分享按钮'],
  ['Seal it &amp; get a short link', '一键封存，生成收礼短链'],
  ['Photos are compressed and synced to the cloud, and you get a /c/ gift link plus a 9:16 QR story poster — easy to share anywhere.', '照片自动压缩并同步云端，生成专属 /c/ 收礼短链和带二维码的 9:16 纪念海报；发微信、朋友圈、小红书都方便。'],
  ['>Short link + poster<', '>专属短链 + 海报<'],
  ['aria-label="View a larger image of the recipient page"', 'aria-label="查看收礼页大图"'],
  ['Real recipient view: the 3D tree lit with hanging Polaroids', '真实收礼页：挂满拍立得的 3D 圣诞树被点亮'],
  ['They open it &amp; light the tree', 'Ta 点开贺卡，点亮圣诞树'],
  ['They see a pure recipient page with no editing controls: the gilt card opens, golden dust rises, the 3D tree lights up and Polaroids orbit its branches.', 'Ta 看到的是没有编辑按钮的纯净现场：烫金贺卡翻开、金尘升起、3D 圣诞树亮起，拍立得在松枝间缓缓旋转。'],
  ['>Pure recipient page<', '>纯净收礼页<'],

  // ── 玩法亮点 ──
  ['A whole Christmas tree inside one card', '一张贺卡里，藏着一整棵圣诞树'],
  ['Not a static image — an interactive 3D gift they can open, orbit, read and send back.', '不是一张静态图片，而是一个可以打开、旋转、阅读、回赠的 3D 礼物现场。'],
  ['>Gilt Card Unboxing<', '>烫金贺卡开箱<'],
  ['Their name is embossed in gold foil. Tap the cover to open it and watch golden dust light up the tree.', '收件人昵称实时烫金压印，轻点封面翻开，金尘升空点亮整棵圣诞树。'],
  ['>Polaroid Memory Tree<', '>拍立得记忆树<'],
  ['Hang 3–12 photos, orbit 360°, zoom in, and add a handwritten caption to each one.', '挂 3–12 张合照，360° 旋转、缩放、点开细看，每张都能写一句手写配文。'],
  ['>3 Holiday Melodies<', '>3 首圣诞名曲<'],
  ['Music-box Jingle Bells, starlight harp Silent Night and warm carillon Merry Wish play as the card opens.', '八音盒《铃儿响叮当》、星空竖琴《平安夜》、暖冬钟琴《圣诞颂歌》，打开自动响起。'],
  ['>Wax-Seal Letter<', '>火漆长信<'],
  ['Pour the things you never say into a sealed letter and read it slowly after the tree lights up.', '把说不出口的话写进一封带火漆封印的长信，等树亮起后慢慢展信阅读。'],
  ['>Short Link + QR Poster<', '>专属短链 + 扫码海报<'],
  ['One /c/ link opens the gift page, plus a 9:16 story poster with a scannable QR code.', '一条 /c/ 短链直达收礼现场，还能生成 9:16 带二维码的纪念海报晒朋友圈。'],
  ['>One-Tap Reply<', '>收礼人一键回赠<'],
  ['After opening, they can send one back in one tap — your name is pre-filled, so the wish travels both ways.', 'Ta 打开后可以一键回赠同款，自动填好你的名字，祝福变成双向奔赴。'],

  // ── 双向互寄 ──
  ['It doesn’t end when you hit send', '不是发完就结束，而是一次双向互寄'],
  ['After the tree and letter, recipients are invited to send a card back — your name is pre-filled and it takes 30 seconds. Every card starts the next one.', '收礼人看完树和长信后，页面会邀请 Ta 回赠一张——自动填好你的名字，30 秒完成回礼。每一张贺卡，都是下一次传递的起点。'],
  ['>You send<', '>你送出<'],
  ['Create and seal a private gift link', '定制并封存一条专属收礼短链'],
  ['>They open<', '>Ta 拆卡<'],
  ['Open the card, light the tree, read the letter', '翻开贺卡、点亮圣诞树、读完长信'],
  ['>They reply<', '>Ta 回赠<'],
  ['One-tap reply with recipient pre-filled, no sign-up', '一键回赠，自动填好收件人，无需注册'],
  ['👁️ Preview Recipient View', '👁️ 先体验收礼人视角'],

  // ── 场景 ──
  ['For everyone who matters', '适合寄给每一个重要的人'],
  ['Not sure what to write? Pick a moment — greetings and letter templates are ready.', '不知道写什么？先挑一个场景，祝福语和长信模板都已备好。'],
  ['>Partner<', '>恋人<'],
  ['Anniversaries, long-distance confessions &amp; goodnight surprises', '纪念日、异地告白与晚安惊喜'],
  ['>Family<', '>家人<'],
  ['For parents and relatives far away, with photos that matter', '爸妈与远方亲人，把想念装进合照'],
  ['>Best Friends<', '>闺蜜挚友<'],
  ['The memories you grew up with belong on the tree', '一起长大的回忆，值得挂在树上'],
  ['>Colleagues<', '>同事伙伴<'],
  ['Year-end thanks and New Year wishes, warm but not awkward', '年末感谢与新年祝福，体面不尴尬'],
  ['>Classmates<', '>同学班级<'],
  ['A New Year promise to everyone in the group', '一起跨年的约定，发给每个人'],
  ['>Someone to Thank<', '>想感谢的人<'],
  ['A late thank-you is still right on time', '一句迟到的谢谢，现在寄也不晚'],

  // ── 专题 ──
  ['📚 Holiday Guides', '📚 玩法专题与场景指南'],
  ['Want to see examples and full tutorials? These 2 guides cover every step.', '想先看成品和完整教程？这 4 篇专题里有详细步骤与场景建议。'],
  ['href="/3d-christmas-card"><strong><span>Interactive 3D Christmas Card</span>', 'href="/zh/3d-christmas-card"><strong><span>3D 圣诞电子贺卡定制</span>'],
  ['A gilt greeting card with music, letter &amp; Polaroid tree', '烫金贺卡 · 配乐、长信与拍立得照片树全流程'],
  ['href="/online-christmas-tree"><strong><span>Online Photo Christmas Tree</span>', 'href="/zh/christmas-tree-album"><strong><span>3D 圣诞树照片相册</span>'],
  ['Turn family &amp; couple photos into hanging Polaroids', '把 12 张情侣/家人合照变成挂满松枝的拍立得'],
  ['>All guides →</button>', '>全部 4 篇 →</button>'],

  // ── 我的贺卡 / 常见问题 ──
  ['>My Cards</h3>', '>我制作的贺卡</h3>'],
  ['Lost the link? Cards sealed in this browser are remembered here.', '链接弄丢了？这里会记住你在这个浏览器里封存过的贺卡。'],
  ['Frequently Asked Questions', '常见问题'],
  ['Everything you might want to know about creating, opening and privacy.', '关于定制、收礼和隐私，你可能想知道的都在这里。'],
  ['<summary>Is it really free? Do I need an account?</summary><p>Creating a card and generating a gift link are free — no sign-up, no login and no app. Classic Red &amp; Gold theme, up to 3 photos and all 3 melodies are always free. Premium themes or more photos can be unlocked per card, or with a Friends Pack of 5 or a Holiday Pack of 10.</p>', '<summary>真的免费吗？需要注册登录吗？</summary><p>免费定制、免费生成收礼短链，不需要注册登录，也不用下载 App；经典红绿金主题、3 张以内照片与 3 首配乐永久免费。用到精致版主题或更多照片时，可按张解锁，或选 5 张亲友包 / 10 张节日包。</p>'],
  ['<summary>How much does Premium cost?</summary><p>A Single Card unlock is $2.99 (¥19.9), a Friends Pack of 5 unlocks is $11.99 (¥79), and a Holiday Pack of 10 unlocks is $17.99 (¥119). All are one-time payments with no auto-renewal, unlocks never expire, and unused unlocks can be refunded within 7 days. See the Pricing page for the full comparison and refund details.</p>', '<summary>精致版怎么收费？</summary><p>单张解锁 ¥19.9（$2.99），亲友包 5 张 ¥79（$11.99），节日包 10 张 ¥119（$17.99）；都是一次性付费、不自动续费，额度不过期，未使用额度 7 天内可申请退款。完整对比与退款说明见定价页。</p>'],
  ['<summary>Does the recipient need to log in?</summary><p>No. Your short link opens a pure recipient page with no editing controls, plays your chosen melody and lights the tree when they tap the card.</p>', '<summary>收礼人需要登录才能看吗？</summary><p>不需要。点开你发去的短链就是纯净收礼页：没有编辑按钮，自动播放你选的配乐，轻点贺卡就会点亮圣诞树。</p>'],
  ['<summary>Are my photos and words public?</summary><p>No. Photos and greetings live only in the card link you generate — only someone with the link can see them. Nothing is uploaded to the cloud until you seal the card.</p>', '<summary>照片和祝福语会公开吗？</summary><p>不会。照片和祝福只保存在你生成的贺卡链接里，只有拿到链接的人才能看到；不生成链接就不会上传云端。</p>'],
  ['<summary>How many photos can I add? What if I add none?</summary><p>Free cards can publish up to 3 photos; Premium unlocks up to 12. Photos are auto-compressed to crisp WebP and synced to the cloud. Without photos, 12 hand-drawn winter illustrations are used.</p>', '<summary>可以放几张照片？不放照片可以吗？</summary><p>免费版最多发布 3 张照片，精致版最多 12 张；上传时自动压缩为清晰的 WebP 并同步云端。不放照片也可以，会使用 12 张冬日手绘插画。</p>'],
  ['<summary>What if the link won’t open in their app?</summary><p>Seal the card first to get the short link. If an in-app browser blocks it, copy the link into a browser. You can also save the 9:16 QR poster and let them scan it.</p>', '<summary>对方打不开链接怎么办？</summary><p>先把贺卡封存生成短链；如果对方在微信里打不开，复制链接到浏览器打开即可。也可以保存 9:16 扫码海报，让对方扫码直达。</p>'],
  ['<summary>Can the recipient send a card back?</summary><p>Yes. After opening, they can tap “Create Yours Free” or “Reply with a Card” in the letter — your name is pre-filled and their reply is ready in 30 seconds.</p>', '<summary>收礼人可以回赠吗？</summary><p>可以。Ta 看完后点「制作同款送朋友」或长信里的「回赠一封给 Ta」，会自动填好你的名字，30 秒就能寄回一张。</p>'],

  // ── 底部 CTA ──
  ['Send a glowing winter card tonight', '现在，寄一封会发光的悦笺'],
  ['Ready in 30 seconds, no sign-up, straight to their phone.', '30 秒定制，免登录，直接把收礼短链发到 Ta 的手机里。'],
  ['Free forever · Premium from $2.99 per card — <a href="/pricing">See pricing &amp; refunds →</a>', '免费版永久可用 · 精致版单张 ¥19.9 起，<a href="/zh/pricing">查看定价与退款政策 →</a>'],

  // ── 留言板 ──
  ['>FEEDBACK · GUESTBOOK</span>', '>FEEDBACK · 留言板</span>'],
  ['Leave a note for us', '用过之后，留句话吧'],
  ['Found a bug, hit a payment snag, or have an idea for a new feature? Tell us — the site owner reads every note.', '遇到 bug、付款异常，或者想要什么新玩法？写下来，站长会认真看每一条。'],
  ['>Name (optional)</span>', '>昵称（可选）</span>'],
  ['placeholder="What should we call you?"', 'placeholder="怎么称呼你"'],
  ['>Your message</span>', '>留言内容</span>'],
  ['placeholder="Share your experience, a problem you ran into, or an idea…"', 'placeholder="写下你的使用感受、遇到的问题或想要的功能…"'],
  ['>Post feedback</button>', '>发布留言</button>'],
  ['Messages are shown publicly · Please do not include passwords, ID numbers or other private details', '留言会公开展示 · 请勿填写密码、证件号、手机号等个人敏感信息'],
  ['>Recent notes</strong>', '>最新留言</strong>'],
  ['No notes yet — be the first to leave feedback.', '还没有留言，来做第一个留下建议的人吧。'],
  ['>Load more notes</button>', '>加载更多留言</button>'],

  // ── 页脚 ──
  ['>✦ Yayble</div>', '>✦ 悦笺</div>'],
  ['Christmas season theme · Winter Night Letters', '圣诞季主题 · 冬夜来信'],
  ['Tuck your wishes inside a glowing 3D gilt greeting card.', '把祝福装进一张会发光的 3D 烫金贺卡。'],
  ['Photos and greetings are stored only in your card link — never shown publicly or used for anything else.', '照片与祝福仅保存在你的贺卡链接中，不会公开展示或用于其他用途。'],
  ['>Explore</h5>', '>探索</h5>'],
  ['>How It Works</a>', '>三步玩法</a>'],
  ['>Features</a>', '>玩法亮点</a>'],
  ['>FAQ</a>', '>常见问题</a>'],
  ['>Feedback</a>', '>留言反馈</a>'],
  ['>Guides</h5>', '>专题指南</h5>'],
  ['href="/3d-christmas-card">Interactive 3D Christmas Card</a>', 'href="/zh/3d-christmas-card">3D 圣诞电子贺卡定制</a>'],
  ['href="/online-christmas-tree">Online Photo Christmas Tree</a>', 'href="/zh/christmas-tree-album">3D 圣诞树照片相册</a>'],
  ['>All Guides</button>', '>全部专题</button>'],
  ['>Legal &amp; Pricing</h5>', '>法务与定价</h5>'],
  ['href="/pricing">Pricing &amp; Plans</a>', 'href="/zh/pricing">定价与套餐</a>'],
  ['href="/terms">Terms of Service</a>', 'href="/zh/terms">服务条款</a>'],
  ['href="/privacy">Privacy Policy</a>', 'href="/zh/privacy">隐私政策</a>'],
  ['© 2026 Yayble · No sign-up · No app', '© 2026 悦笺 Yayble · 免登录 · 免下载'],

  // ── 底部主控栏 / 玩法指南 / 照片 ──
  ['aria-label="Album controls"', 'aria-label="相册操作"'],
  ['>Open Preview</span>', '>打开贺卡</span>'],
  ['>✏️ Edit Card</span>', '>✏️ 编辑贺卡</span>'],
  ['>✨ Seal &amp; Share</span>', '>封存送出</span>'],
  ['>✨ Create Yours Free</span>', '>制作同款送朋友</span>'],
  ['>Close Card</button>', '>合上贺卡</button>'],
  ['>Read Letter</span>', '>展信阅读</span>'],
  ['Drag 360° to explore · Tap any Polaroid to zoom in · Create your own card for someone special', '拖动可 360° 赏树 · 点拍立得放大细看'],
  ['>Restore illustrations</button>', '>恢复示例图</button>'],
  ['aria-label="Christmas tree effects"', 'aria-label="圣诞树特效"'],
  ['Made with Yayble · Create your own', '用 悦笺 制作 · 我也做一张'],
  ['>How it works</span>', '>玩法指南</span>'],
  ['aria-label="Close how-it-works guide"', 'aria-label="关闭玩法指南"'],
  ['Tap the gilt greeting card to open the 3D Christmas tree. Drag to orbit 360°, pinch or scroll to zoom.<br>Tap “Customize” at the top left to write a wish, add photos and pick music, then create a private gift link.', '轻点烫金贺卡打开 3D 圣诞树，拖动可 360° 旋转，双指或滚轮缩放。<br>点左上角「定制送礼」写下祝福、传照片、选配乐，即可生成专属收礼短链。'],
  ['>More features &amp; guides</summary>', '>更多玩法与专题</summary>'],
  ['>3 holiday melodies</td>', '>3 首圣诞配乐</td>'],
  ['>Crystal music-box Jingle Bells, starlight-harp Silent Night &amp; warm carillon Merry Wish</td>', '>内置《铃儿响叮当》八音盒、《平安夜》星空竖琴与《圣诞颂歌》暖冬钟琴</td>'],
  ['>Gilt card cover</td>', '>烫金贺卡封面</td>'],
  ['>Type a name and it is embossed in gold foil in real time; open the card and golden dust rises as the tree grows</td>', '>输入收件人昵称实时烫金压印，点开贺卡金色星尘升空长出圣诞树</td>'],
  ['>Two pure views</td>', '>双端纯净分离</td>'],
  ['>Senders customize and seal a cloud link; recipients open a pure gift moment with no editing buttons</td>', '>送礼人自由定制并封存云端短链，收礼人打开为无编辑按钮的纯净礼物现场</td>'],
  ['>Private link &amp; poster</td>', '>专属短链与海报</td>'],
  ['>Seal once to get a /c/ gift link and a 9:16 QR keepsake poster, or send one back in a tap</td>', '>一键封存生成 /c/ 收礼短链与 9:16 带二维码纪念海报，也可一键回赠同款</td>'],
  ['>View all 4 guides →</button>', '>查看全部 4 个专题 →</button>'],
  ['aria-label="Previous"', 'aria-label="上一张"'],
  ['aria-label="Next"', 'aria-label="下一张"'],
  ['aria-label="Put photo back" title="Put photo back"', 'aria-label="放回照片" title="放回照片"'],
  ['aria-label="Photo caption, press Enter to save"', 'aria-label="照片说明，按回车保存"'],
  ['>Release to add photos</div>', '>松开手指或鼠标，添加照片</div>'],

  // ── 弹窗与抽屉 ──
  ['aria-label="Close"', 'aria-label="关闭"'],
  ['>Yayble · 9:16 Story Card</h2>', '>悦笺 · 分享贺卡</h2>'],
  ['alt="Christmas card preview"', 'alt="圣诞贺卡预览"'],
  ['>Pick a wish</strong>', '>选择祝福语</strong>'],
  ['>Scroll for more</small>', '>上下滑动，查看更多</small>'],
  ['>Save 9:16 Story Image</button>', '>保存贺卡图片</button>'],
  ['>Recapture Current 3D Angle</button>', '>重新截取当前视角</button>'],
  ['>Share to Instagram Stories, TikTok or WhatsApp Status with scannable QR</p>', '>也可长按贺卡图片保存</p>'],
  ['aria-label="Card studio"', 'aria-label="定制贺卡工作台"'],
  ['>✦ Customize Yayble Card</h2>', '>✦ 定制悦笺贺卡</h2>'],
  ['Just 3 steps: write a wish → add photos → create your link. Everything else works with defaults.', '只需 3 步：写下祝福语 → 挂上照片 → 生成收礼链接，其余都可以直接用默认。'],
  ['>Who It\'s For</span>', '>写给谁</span>'],
  ['>Recipient Name (To)</span>', '>收件人昵称 (To)</span>'],
  ['placeholder="Sarah"', 'placeholder="林小满 / Sarah"'],
  ['>Your Name (From)</span>', '>你的署名 (From)</span>'],
  ['placeholder="Alex"', 'placeholder="阿泽 / Alex"'],
  ['>Main Greeting</span>', '>主祝福语</span>'],
  ['>Editable custom greeting</small>', '>支持自由改写</small>'],
  ['>Add Photos</span>', '>挂上照片</span>'],
  ['>Current: 12 illustrations<', '>当前：12 张插画<'],
  ['>Select Photos for Tree</span>', '>从相册选照片挂上树</span>'],
  ['>Restore Illustrations</span>', '>恢复默认插画</span>'],
  ['Optional: select 3–12 photos (free cards publish up to 3; Premium up to 12); auto-compressed to crisp WebP &amp; synced to cloud. Without photos, 12 winter illustrations are used.', '可选：一次多选 3～12 张照片（免费版最多发布 3 张，精致版 12 张），封存时自动压缩为轻量 WebP 存入云端。不传照片也会使用 12 张默认冬日插画。'],
  ['>Handwritten Polaroid Captions (Optional)</summary>', '>给每张照片写一句手写配文（可选）</summary>'],
  ['>Music &amp; Palette</span>', '>配乐与配色</span>'],
  ['>🎵 Choose Background Melody</span>', '>🎵 选择收礼背景音乐</span>'],
  ['>Tap to preview · Plays when the card opens</small>', '>点击试听 · 打开贺卡自动响起</small>'],
  ['>🎨 Choose Tree &amp; Card Palette</span>', '>🎨 选择圣诞树与封面配色</span>'],
  ['>💌 Add a Wax-Seal Letter (Optional)</summary>', '>💌 附一封火漆长信（可选）</summary>'],
  ['>Optional—templates for partner / friend / family are ready by default.</p>', '>不写也可以，默认已按情侣 / 朋友 / 家人场景准备好模板。</p>'],
  ['>Premium: 4 themes · 12 photos · no badge</span>', '>精致版：4 套主题 · 12 张照片 · 去角标</span>'],
  ['>Buy</button>', '>购买</button>'],
  ['>👁️ Recipient View</button>', '>👁️ 看收礼效果</button>'],
  ['>✨ Create Card Link</button>', '>✨ 生成收礼链接</button>'],
  ['>Dearest you,</div>', '>致 亲爱的你：</div>'],
  ['>— Yayble</div>', '>— 悦笺</div>'],
  ['>💌 Keep This Letter</button>', '>💌 收下这封信</button>'],
  ['>💌 Reply with a Card</button>', '>💌 回赠一封给 Ta</button>'],
  ['>✨ Your Yayble Card Is Ready!</h2>', '>✨ 悦笺贺卡已封存</h2>'],
  ['>☁️ Synced to cloud short link</div>', '>☁️ 已同步至云端短链</div>'],
  ['Copy the private gift link below and send it. When they open it, they see a pure gift moment with every editing button hidden:', '复制下方专属收礼链接发给对方，对方打开看到的是隐藏一切编辑按钮的纯净礼物现场：'],
  ['>📱 Scan the QR code or send the link to the recipient</div>', '>📱 手机扫码或发送链接给收礼人</div>'],
  ['>👁️ Open recipient view in a new tab ↗</a>', '>👁️ 在新标签页打开收礼效果 ↗</a>'],
  ['aria-label="Quick share"', 'aria-label="快速分享"'],
  ['>📱 System share</button>', '>📱 系统分享</button>'],
  ['>✉️ Email</a>', '>✉️ 邮件</a>'],
  ['>💬 SMS</a>', '>💬 短信</a>'],
  ['>🔗 Copy gift link</button>', '>🔗 复制收礼短链接</button>'],
  ['>💬 Copy invite text + link</button>', '>💬 复制邀约文案+链接</button>'],
  ['>🖼️ Create a 9:16 QR story poster</button>', '>🖼️ 生成 9:16 朋友圈/IG 扫码纪念海报</button>'],
  ['>💌 Create Your Own 3D Yayble Card</h2>', '>💌 我也要寄一张悦笺贺卡</h2>'],
  ['Create your own 3D gilt greeting card for someone special in 30 seconds:', '30 秒定制一张专属 3D 烫金贺卡送给重要的人：'],
  ['💌 Reply with a card to them (recipient pre-filled)', '💌 回赠一张给 Ta（自动填好收件人）'],
  ['✨ Create my 3D card now', '✨ 立即制作我的 3D 贺卡'],
  ['🖼️ Save a 9:16 story poster of this tree', '🖼️ 保存当前这棵树的 9:16 纪念海报晒朋友圈'],
  ['>❄ Yayble Guides</h2>', '>❄ 冬日专题与玩法</h2>'],
  ['Pick a guide to explore each format, compare features and see finished examples.', '选一篇专题，看看不同玩法、横向对比与成品示例。'],
  ['>Chinese Guides</h3>', '>中文专题</h3>'],
  ['>3D Christmas Card</strong><span>Photos, a letter &amp; music inside a 3D gilt card</span>', '>3D 圣诞电子贺卡</strong><span>把照片、长信与配乐装进一张 3D 烫金贺卡</span>'],
  ['href="/online-christmas-tree"><strong>Online Christmas Tree</strong><span>Polaroid memories hanging on pine branches, orbit 360°</span>', 'href="/zh/christmas-tree-album"><strong>圣诞树照片相册</strong><span>挂在松枝上的拍立得回忆，可 360° 旋转欣赏</span>'],
  ['>✨ Create My Free 3D Card Now</button>', '>✨ 立即免费定制我的 3D 贺卡</button>'],
  ['>✦ Unlock Premium</h2>', '>✦ 解锁精致版贺卡</h2>'],
  ['aria-label="Choose a plan"', 'aria-label="选择套餐"'],
  ['Please enable JavaScript to open this winter memory book.', '请开启浏览器的 JavaScript，以翻开圣诞记忆之书。'],

  ['title="Create a 9:16 keepsake poster"', 'title="生成 9:16 纪念海报"'],

  // ── HTML 注释（不影响渲染，仅保持源码纯英文） ──
  ['Home feature icons: custom line icons', '首页玩法亮点：定制线性图标'],
  ['Creator / recipient view switch (auto-hidden on real gift links for a 100% pure recipient page)', '制卡人与收礼人双端视角切换器（真实收礼短链打开时自动隐藏，呈现 100% 纯净收礼页）'],
  ['Theme palette and music switch only show in creator view; recipient view locks the theme & music chosen by the sender', '主题色盘与切歌仅在制卡人视角显示；收礼人视角自动锁定送礼人挑好的主题与音乐'],
  ['Scrollable home landing: hero card + how it works + features + reply loop + occasions + guides + FAQ + footer (auto-hidden when a gift link / open card / drawer / modal is active)', '可滚动首页落地页：首屏互动贺卡 + 玩法步骤 + 亮点 + 双向互寄 + 场景 + 专题 + 常见问题 + 页脚（收礼链接 / 开卡 / 抽屉 / 弹窗时自动让位）'],
  ['Keep this hidden hook for legacy logic; the poster entry lives inside the seal/share flow', '保留隐藏钩子兼容原逻辑，海报入口统一收进封存/分享流'],
  ['Brand badge at the bottom of free recipient pages (auto-hidden for Premium cards)', '免费版收礼页底部的品牌角标（精致版自动隐藏）'],
  ['1. All-in-one card studio drawer (write a wish → add photos → pick music & palette → create a link)', '1. 极简一站式制卡抽屉（写祝福 → 挂照片 → 选配乐配色 → 生成链接）'],
  ['2. Wax-seal parchment letter modal', '2. 火漆羊皮信笺阅读弹窗'],
  ['3. Cloud seal & share modal (calls the Worker /api/cards for a /c/ short link; falls back to an offline link when not deployed)', '3. 云端封存分享弹窗（优先调用 CF Worker /api/cards 生成 /c/短码，本地未部署时自动无缝回退离线链接）'],
  ['4. Reply-loop modal shown after the recipient finishes the card', '4. 收礼人欣赏完后的裂变转化弹窗'],
  ['5. Guides hub: all SEO landing pages in one discoverable panel', '5. 专题玩法总入口：把 4 个 SEO 落地页集中成一个可发现的面板'],
  ['6. Premium paywall: single unlock / Friends Pack 5 / Holiday Pack 10 (no login; credits are tracked per anonymous device, email is used for receipts and recovery)', '6. 精致版付费墙：单张解锁 / 亲友包 5 张 / 节日包 10 张（免登录，额度按本机匿名身份记录，邮箱用于收据与找回）'],
  ['Home guestbook: visitor feedback / bug reports (public notes, name and message only)', '首页底部留言板：访客反馈 / 问题上报（留言公开，仅需昵称与内容）'],
];

const BLOCK_RE = /(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>)/gi;

/**
 * 把首页静态壳（默认英文）按语言本地化；lang === 'zh' 时换回中文，其余原样返回。
 */
export function localizeHomeHtml(html, lang) {
  if (lang !== 'zh' || !html) return html;
  const pairs = [...HOME_MARKUP_I18N].sort((a, b) => b[0].length - a[0].length);
  return html
    .split(BLOCK_RE)
    .map((part, i) => {
      if (i % 2 === 1) return part; // script / style 块不处理
      let out = part;
      for (const [en, zh] of pairs) {
        if (out.includes(en)) out = out.split(en).join(zh);
      }
      return out;
    })
    .join('');
}
