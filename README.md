# 悦笺 · Yayble（单 Cloudflare Worker 全栈 + 双语 SEO 部署包）

> 悦笺 Yayble 的默认首页为 2027 元旦烟花贺卡。导航栏保留「冬夜来信 / Winter Night Letters」圣诞照片树入口。两种贺卡共用 Worker `winter-letter`、D1 库 `winter-letter-db`、上传接口和本地制卡记录。
>
> **架构说明**：采用 Cloudflare 官方最新 **Workers + Static Assets (`run_worker_first`)** 单体架构——**只需部署这一个 Worker，无需再额外部署 Cloudflare Pages**。全站静态页、云端 API、短链预注入与全套双语 SEO 落地页全部在一个 Worker 内完成。

---

## 一、 全站路由与 SEO 矩阵

| 路由路径 | 语言 | 定位与核心词 |
| :--- | :--- | :--- |
| `/` | 英文（默认） | 元旦烟花贺卡，服务端输出英文正文与 FAQ。旧地址 `/?lang=zh`、`/?lang=en` 301 至 `/zh`、`/` 并保留其他参数 |
| `/zh` | 中文 | 元旦烟花贺卡，服务端输出中文正文与 FAQ |
| `/?theme=christmas`、`/zh?theme=christmas` | 英/中 | 圣诞照片树。专题制卡、离线收礼和支付回跳参数仍进入圣诞应用 |
| `/en`、`/en/`、`/en/*` | — | 301 到无 `/en` 前缀的英文规范地址（`/en` → `/`、`/en/pricing` → `/pricing`，保留其余查询参数） |
| `/3d-christmas-card` | 英文 | 核心主词页：`Interactive 3D Christmas Card`, `Send 3D Christmas Card as a Link` |
| `/online-christmas-tree` | 英文 | 照片树页：`Online Photo Christmas Tree`, `Photo Christmas Tree` |
| `/zh/3d-christmas-card` | 中文 | 中文贺卡页：`3D 圣诞电子贺卡在线定制`、`3D 圣诞节电子贺卡` |
| `/zh/christmas-tree-album` | 中文 | 中文照片树页：`3D 圣诞树照片相册`、`可以挂照片的圣诞树` |
| `/deco-my-tree-alternative`、`/digital-gift-card-wrapper` | — | 旧专题 301 重定向至 `/3d-christmas-card` |
| `/zh/friend-wish-tree` | — | 旧专题 301 重定向至 `/zh/3d-christmas-card` |
| `/pricing`、`/zh/pricing` | 英/中 | 公开定价页：Free / 单张解锁 ¥19.9·$2.99 / 亲友包 5 张 ¥79·$11.99 / 节日包 ¥119·$17.99（一次性付费、不自动续费、额度不过期），含 Service/OfferCatalog（按页面主币种） + FAQPage JSON-LD |
| `/terms`、`/zh/terms` | 英/中 | 服务条款：服务说明、额度、价格与计费、支付、退款政策、行为规范、免责与责任限制 |
| `/privacy`、`/zh/privacy` | 英/中 | 隐私政策，含邮箱验证、积分会话、设备标识、服务商、保留期限与数据权利 |
| `/admin/feedback` | 中 | 站长留言管理页（`noindex`、不在 sitemap；数据接口需 `FEEDBACK_ADMIN_KEY`，支持筛选全部/已隐藏、隐藏/恢复、删除） |
| `/sitemap.xml` & `/robots.txt` | 自动 | 自动按当前域名动态输出全站 Sitemap（含 `xhtml:link hreflang`）并禁止收录 `/c/` 私人收礼页 |
| `/c/:id` | 动态 | 按卡片数据选择收礼页。元旦链接预览显示通用封面，正文留在卡内。有效短链包含 `noindex, nofollow`，任何拿到链接的人均可查看 |

---

## 二、 本地一键启动预览（零依赖，无需 `npm install`）

确保电脑装有 **Node.js 18+**，进入目录直接运行：

```bash
npm run dev
```

打开终端打印的本地地址（默认 `http://127.0.0.1:8787/zh` 为中文页），点击「预览动画」或「制作我的贺卡」。本地生成的链接与扫码海报指向本地服务器。对外分享时请在已部署的域名下制卡。

使用 Node.js 24 运行 `node --test scripts/*.test.mjs` 检查双语首页、静态资源、短链、历史入口、SEO、邮箱验证、跨设备余额、充值和扣分。积分测试通过内置的 `node:sqlite` 执行实际 SQL。

---

## 三、 线上部署到 Cloudflare Workers（3 条命令）

```bash
# 1. 安装 wrangler 并登录 Cloudflare
npm install
npx wrangler login

# 2. 创建线上 D1 数据库，将输出的 database_id 替换进 wrangler.toml
npx wrangler d1 create winter-letter-db

# 3. 一键发布全球边缘节点（首次请求会自动建表，无需手动导表）
npx wrangler deploy
```

---

## 四、两种贺卡的使用与维护

- **元旦首页**由 `src/new-year.js` 渲染，样式、插画和音频在 `public/new-year/`。首屏提供制作与预览，往下是制作步骤、本机最近 8 个链接（有记录时显示）和常见问题。`/zh#write` 与 `/#write` 可直达中英文元旦编辑器。
- **动画**由 `app.js` 和 `night.js` 控制。轻点封面翻开贺卡，三秒倒数后烟花汇成 2027，祝福和署名逐行出现。点夜空可加放烟花，可暂停、静音和重播。系统开启减弱动效时直接显示祝福。页面隐藏、舞台离开视口或打开对话框时暂停绘制。
- **制作与分享**由 `studio.js` 负责。可写 80 字祝福、600 字长信和添加至多 3 张照片，免费且无需登录。预览留在本机，生成链接时才上传照片和内容。可复制链接、保存 1080 × 1920 扫码海报，支持浏览器原生分享。收礼人读信、看照片后可回赠，浏览器允许时自动对调双方称呼。
- **历史兼容**由 `src/worker.js` 按 `payload_json.occasion` 分流，只有 `ny2027` 使用元旦收礼页。没有该字段的卡继续使用 `public/index.html` 中的圣诞应用，中文静态文案由 `src/home-i18n.js` 提供。两端共用 `public/qr.js` 和 `winter-letter-my-cards`，无需迁移数据库。

---

### 元旦姓名烟花与积分

首页「预览动画」用示例姓名演示烟花。打开 `/zh#write`，填写收件人，选择「姓名烟花」即可免费预览自己的版本。从首页「积分」或编辑器的余额入口可查询和充值。收件人可以回赠，也可以点「我也送一场烟花」另做一张。转送只带入本人的署名，收件人、私信、照片和付费效果均不沿用。

- 标准贺卡和收件人观看免费。姓名烟花每生成一个新链接消耗 10 积分。单次充值以 10 积分为单位，每份 ¥6.9 或 $0.99，可指定数量，无订阅。
- 在「积分」中用邮箱验证码登录（中文入口 `/zh#points`，英文入口 `/#points`）。换设备或清除 Cookie 后，验证原充值邮箱即可恢复余额。「退出」撤销当前浏览器的登录，其他设备可继续使用。验证期间会在本机临时保存编辑中的草稿和照片，便于切到邮件应用后返回。草稿、照片和本机制卡记录不会通过邮箱同步。圣诞额度保持独立。
- 充值回跳通过 `?points=订单号` 核对已验证邮箱的订单，用 IndexedDB 还原本地草稿。生成链接需主动确认，`POST /api/cards` 以积分账户和请求编号去重，在 D1 事务中扣分并存卡。若扣分后网络中断，可原样重试或在同一标签页刷新，按请求编号找回已生成的链接。
- 本机 localhost 或 127.0.0.1 可用 mock 测试。正式环境用 Waffo 时，除商户和回调密钥外，还需配置独立积分商品 `WAFFO_PRODUCT_POINTS`。Stripe 沿用支付和回调密钥。未配置支付服务时线上积分充值关闭。
- 在 `/admin/ny2027` 输入现有 `FEEDBACK_ADMIN_KEY` 查看近 1、7、30 或 90 天汇总。可用请求头 `X-Admin-Key` 查询 `/api/ny/stats?days=7`。前端只上报预览类型和分享、拆封、回赠、转送操作，制卡与付款由服务端记录。仅主动打开计入收件人数，按匿名浏览器去重并排除发卡者，模拟订单单列。分享操作无法证明消息送达。

#### 验证码邮件

- 运行 `npm run dev` 后，验证码只显示在启动服务的终端。使用 `npx wrangler dev --local --var NY_EMAIL_FROM:verify@notify.example.org` 可测试实际 Worker 绑定，模拟邮件路径见 Wrangler 输出。两种方式均不寄出真实邮件。
- 正式环境需在 [Cloudflare Email Sending](https://developers.cloudflare.com/email-service/get-started/send-emails/) 启用发信域名。给任意用户投递验证码需要 Workers Paid，[免费计划只支持账户内已验证的收件地址](https://developers.cloudflare.com/email-service/)。在 Worker 环境变量中设置该域名下的 `NY_EMAIL_FROM` 发信地址。`wrangler.toml` 绑定名为 `NY_EMAIL`，使用 [Workers 发信接口](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/)。未配置发信地址或发送请求失败时返回 503，免费制卡不受影响。
- `POST /api/ny/request-code` 接收 `email` 和 `lang`。`POST /api/ny/verify` 在发起请求的浏览器中核对邮箱和 6 位验证码。验证码 10 分钟有效，单次使用，最多尝试 5 次。未完成验证时重发间隔 60 秒，重发成功后本浏览器的旧码失效。每小时每个邮箱最多请求发送 5 次，每个 IP 最多 30 次，投递失败也计入限额。验证码和登录凭据仅以摘要入库。
- `GET /api/ny/wallet` 登录前返回 `points: null`，登录后返回余额、邮箱及 `walletId`。登录会话最长 30 天，`POST /api/ny/logout` 可撤销本次会话。充值和生成姓名烟花链接都要传当前页面的 `walletId`，服务端核对登录身份以防切换账户后误扣。

#### 旧余额归集

服务器按去除首尾空格并转成小写后的邮箱汇总已支付的 `ny_points` 订单，再减去旧消费和新的 `ny_wallet_spends` 流水。首次验证时自动创建 `ny_wallets` 记录。旧版 `ny_spends` 只记录设备，若同一设备用过多个邮箱，则按付款先后抵扣，付款时间相同按订单号排序。归入各邮箱的旧消费只记入一次 `legacy_debit`，保留旧流水供核对。无需手动导入余额。

---

## 五、圣诞照片树精致版付费（单张解锁 + 亲友包 5 张 + 节日包 10 张）

围绕「精致版素材」设三档收费点：**编辑时可自由预览全部主题与最多 12 张照片，只在点「生成收礼链接」时校验**。美元价按约 6.6 CNY/USD 汇率与人民币价对齐（$2.99 起）；5 张包是中间档（比单张省约 20%），10 张包是走量档（省约 40%），用价格锚定把用户往 10 张包引导。

| SKU | 内容 | 中文价 | 英文价 | 折合每张 |
| :--- | :--- | :--- | :--- | :--- |
| `single` | 1 次精致版解锁（解锁当前这 1 张贺卡） | ¥19.9 | $2.99 | ¥19.9 / $2.99 |
| `pack5` | 5 次精致版解锁（亲友包） | ¥79 | $11.99 | ¥15.8 / $2.40 |
| `pack10` | 10 次精致版解锁（节日包） | ¥119 | $17.99 | ¥11.9 / $1.80 |

**免费 vs 精致版**

| 能力 | 免费版 | 精致版（消耗 1 次额度） |
| :--- | :--- | :--- |
| 主题 | 经典红绿金 | 全部 4 套（冰雪蓝银 / 粉金梦幻 / 极光流金） |
| 照片 | 最多发布 3 张 | 最多 12 张 |
| 收礼页角标 | 底部显示「用 悦笺 制作 · 我也做一张」 | 自动去掉 |
| 同一张卡改文案重发 | — | 素材（主题 + 照片）不变时不重复扣额度 |

**实现要点**

- **匿名身份**：`GET /api/wallet` 首次访问时下发 `wl_did` Cookie（`HttpOnly; SameSite=Lax; Secure; Max-Age=1 年`），额度记在服务端 D1 账本里，不在 localStorage。
- **账本**：`credit_grants`（订单幂等发放）+ `card_unlocks`（每张精致卡消耗 1 次，以 `card_id` 为主键）；余额 = 已发放 − 已消耗，扣减用单条 `INSERT … SELECT … WHERE 余额 > 已用` 原子完成。
- **发布校验**：`POST /api/cards` 服务端强制判断 `th > 0 || ph.length > 3`，额度不足返回 `402 { error: 'premium_required' }`，前端弹付费墙；同一张卡带 `reuse` 且主题与照片未变时免扣。
- **支付**：`POST /api/orders` 创建订单并返回收银台地址。通道优先级：`PAY_PROVIDER` 指定 > **Waffo Pancake**（配置了 `WAFFO_MERCHANT_ID` + `WAFFO_PRIVATE_KEY`）> Stripe（配置了 `STRIPE_SECRET_KEY`）> 内置模拟收银台 `/pay/mock`（测试用，不真实扣款）。
  - **Waffo Pancake**：Worker 内用 Web Crypto 实现 RSA-SHA256 请求签名（`METHOD\nPATH\nTIMESTAMP\nBASE64(SHA256(BODY))`），调用 `POST /v1/actions/checkout/create-session` 创建收银台（金额用 `priceSnapshot` 由服务端锁定，币种 zh→CNY / en→USD，`metadata.orderId` 透传）；`POST /api/webhooks/waffo` 用 Dashboard 的 Webhook Public Key 校验 `X-Waffo-Signature`（`t=<ms>,v1=<b64>`，签名原文 `${t}.${rawBody}`，容忍 45 分钟重试），`order.completed` 幂等入账。
  - **Stripe**：配置 `STRIPE_SECRET_KEY` 后自动走 Stripe Checkout，`POST /api/webhooks/stripe` 验签后幂等入账。
- **回跳闭环**：支付前前端把待发布贺卡（含已上传照片 URL）存进 `localStorage`，回跳 `/?paid=1&order=...` 后轮询订单 → 刷新额度 → 自动完成封存并弹出分享弹窗。
- **跨设备找回**：下单必填收据邮箱（存在 `orders.email`），钱包接口回传最近一次邮箱，为后续「邮箱魔法链接找回额度」预留了凭证。

**上线收款（Waffo Pancake，推荐）**

> Waffo 店铺审核（Business Details / KYB，约 1–3 个工作日）硬性要求：免登录可见的**独立定价页**（方案名、价格、计费周期、是否自动续费、包含功能）、完整的**服务条款 + 隐私政策**、**页脚法务链接与客服邮箱**（当前为 `support@yayble.com`，需与审核邮箱一致）。这些页面已内置在 `/pricing`、`/terms`、`/privacy` 及 `/zh/*` 版本，并已加入 sitemap、首页页脚、付费墙与 SEO 专题页页脚。店铺「输入网址自动创建」会读取线上定价页，因此需先部署站点再一键导入，导入后核对三个一次性商品与双币种价格。
>
> 改价时三处同步：`src/worker.js` 的 `SKUS`、`public/index.html` 的 `FALLBACK_SKUS`（付费墙显示）、`src/seo-pages.js` 的 `PRICING_COPY` / `LEGAL_COPY`（定价页与条款）。

1. 在 Waffo Dashboard → **API & Development** 创建 API Key，拿到 `Merchant ID`（`MER_...`）和 RSA 私钥（PEM）。
2. 在 **Products** 建三个一次性（One-time）产品：`单张精致版解锁`、`亲友包 · 5 张`、`节日包 · 10 张`，各填一个展示价即可（实际扣款金额由服务端 `priceSnapshot` 按价目表锁定：¥19.9 / $2.99、¥79 / $11.99、¥119 / $17.99）。
3. 在 **Settings → Webhooks** 添加 HTTP Webhook：`https://yayble.com/api/webhooks/waffo`，勾选 `order.completed`，复制页面上的 **Webhook Public Key**（测试 / 生产各一把）。
4. 配置密钥并部署：

```bash
npx wrangler secret put WAFFO_MERCHANT_ID          # MER_...
npx wrangler secret put WAFFO_PRIVATE_KEY          # -----BEGIN PRIVATE KEY----- 整段
npx wrangler secret put WAFFO_PRODUCT_SINGLE       # PROD_... 单张解锁（或只配通用 WAFFO_PRODUCT_ID）
npx wrangler secret put WAFFO_PRODUCT_PACK5        # PROD_... 亲友包 5 张（未配置时回退到单张产品，金额仍由 priceSnapshot 锁定）
npx wrangler secret put WAFFO_PRODUCT_PACK10       # PROD_... 节日包
npx wrangler secret put WAFFO_WEBHOOK_PUBLIC_KEY   # Dashboard 上的 Webhook Public Key
npx wrangler deploy
```

> 若三个套餐共用一个商品，可用 `npx wrangler secret put WAFFO_PRODUCT_ID` 配置通用商品 ID。商户 ID 和店铺 ID 不能代替商品 ID。若 `POST /api/orders` 返回 `503 product_not_configured`，请检查所选套餐对应的商品 ID 或通用商品 ID。
>
> 可选：`WAFFO_STORE_ID`（校验事件 `storeId` 归属）、`WAFFO_ENV`（`test` / `prod`，校验事件 `mode`）、`WAFFO_BASE_URL`（默认 `https://api.waffo.ai`）。本地联调测试模式时可直接用环境变量启动：`WAFFO_MERCHANT_ID=... WAFFO_PRIVATE_KEY=... WAFFO_PRODUCT_ID=... npm run dev`（`scripts/dev-server.mjs` 会透传这些变量）。
>
> 注意：不配置任何支付密钥时，任何人访问 `/pay/mock` 都能免费「模拟支付成功」，**正式上线前务必配置 Waffo Pancake（或 Stripe）**。Waffo 收银台没有 `cancelUrl`，买家关闭收银台不会自动跳回，需要自己返回站点；付款成功后在收银台成功页点 **Done** 才会跳到 `successUrl`（`/?paid=1&order=...`），前端会轮询订单状态约 30 秒等待 Webhook 入账。本地 `npm run dev` 下订单与额度保存在 `.local-db/db.json`。

---

## 六、首页留言板（反馈 / 问题上报）

从元旦首页页脚进入留言板（中文 `/zh?theme=christmas#homeFeedback`，英文 `/?theme=christmas#homeFeedback`）。圣诞页底部保留留言表单和公开留言列表。

- **表单**：昵称（可选，≤20 字）、留言内容（2–300 字，带字数统计）、蜜罐字段；留言正文与昵称公开展示。不收集联系方式，也不做分类选择（表单只有昵称 + 内容两项）。
- **接口**：`GET /api/feedback?limit=6&before=<createdAt>` 读取公开留言；`POST /api/feedback` 发布（服务端校验长度、拦截网址/域名、蜜罐、同一设备 10 分钟内最多 3 条，返回 `too_short / too_long / has_link / rate_limited`）。
- **存储**：D1 `feedback` 表（`id, name, message, contact, category, lang, status, device_id, created_at`），首次访问自动建表，本地 `npm run dev` 存在 `.local-db/db.json`。其中 `contact` / `category` 两列仅为兼容既有表结构保留，写入恒为空 / `'idea'`，接口不再读写。
- **站长管理**：配置 Worker secret 后访问 `/admin/feedback`，输入密钥即可查看全部留言、按「全部 / 已隐藏」筛选、隐藏/恢复或删除留言；接口为 `GET /api/feedback/admin`、`PATCH /api/feedback/:id`（`{"status":"hidden"|"visible"}`）、`DELETE /api/feedback/:id`，均需请求头 `X-Admin-Key`。

```bash
npx wrangler secret put FEEDBACK_ADMIN_KEY   # 自定义一串足够长的随机密钥
npx wrangler deploy
```

> 未配置 `FEEDBACK_ADMIN_KEY` 时管理接口返回 503，公开留言板不受影响。`/admin/*` 已加入 `robots.txt` 禁止收录，管理页响应头带 `X-Robots-Tag: noindex, nofollow`。留言板不预置任何示例/虚假留言，空状态显示引导文案。

---

## 七、访问统计（GA4 + pvuv.ai）

全站公开页面统一在 `<head>` 注入两段统计脚本，无需额外构建步骤：

- **GA4**：`https://www.googletagmanager.com/gtag/js?id=G-2M11Z5YRWH` + `dataLayer` / `gtag()` 初始化 + `gtag('config', 'G-2M11Z5YRWH')`（标准 gtag.js 直接上报 page_view，不依赖 GTM 容器；若日后要接 GTM 做其他标签，注意不要在容器里再配同一个 GA4 衡量 ID，否则 page_view 会重复计数）。
- **pvuv.ai**：`https://www.pvuv.ai/f.js`，`data-site="uPQbiQb9"`、`data-api="https://in.pvuv.ai"`。
- **注入位置**在圣诞应用 `public/index.html` 的 `<head>` 和 `src/seo-pages.js` 的 `ANALYTICS_HEAD_HTML`。元旦首页、元旦收礼页、SEO 专题页与定价/条款/隐私页共用后者。改统计 ID 时这两处需同步。
- **不注入的页面**：`/admin/feedback` 管理页与 `/pay/mock` 模拟收银台（均为 `noindex` 内部页面）。
- **隐私政策**：`/privacy`、`/zh/privacy` 已同步披露 GA4 与 pvuv.ai 的统计用途、Cookie 说明与选择退出方式（最后更新日期 2026-12-20）。
- **GA4 控制台**：确认已开启「增强型衡量 → 网页浏览量」与数据保留期；如需排除内部流量，在管理后台配置内部流量过滤规则。
