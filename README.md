# 悦笺 · Yayble（单 Cloudflare Worker 全栈 + 双语 SEO 部署包）

> 悦笺 Yayble 的默认首页为 2027 元旦烟花贺卡。导航栏「圣诞贺卡 / Christmas」进入独立的圣诞照片树页面。两种贺卡共用 Worker `winter-letter`、D1 库 `winter-letter-db`、上传接口和本地制卡记录。
>
> **架构说明**：采用 Cloudflare 官方最新 **Workers + Static Assets (`run_worker_first`)** 单体架构——**只需部署这一个 Worker，无需再额外部署 Cloudflare Pages**。全站静态页、云端 API、短链预注入与全套双语 SEO 落地页全部在一个 Worker 内完成。

---

## 一、 全站路由与 SEO 矩阵

| 路由路径 | 语言 | 定位与核心词 |
| :--- | :--- | :--- |
| `/` | 英文（默认） | 元旦烟花贺卡，服务端输出英文正文与 FAQ。旧地址 `/?lang=zh`、`/?lang=en` 301 至 `/zh`、`/` 并保留其他参数 |
| `/zh` | 中文 | 元旦烟花贺卡，服务端输出中文正文与 FAQ |
| `/christmas`、`/zh/christmas` | 英/中 | 圣诞贺卡与 3D 照片树。旧入口 `/?theme=christmas`、`/zh?theme=christmas` 301 到相应语言的独立页面 |
| `/en`、`/en/`、`/en/*` | — | 301 到无 `/en` 前缀的英文规范地址（`/en` → `/`、`/en/pricing` → `/pricing`，保留其余查询参数） |
| `/3d-christmas-card` | 英文 | 核心主词页：`Interactive 3D Christmas Card`, `Send 3D Christmas Card as a Link` |
| `/online-christmas-tree` | 英文 | 照片树页：`Online Photo Christmas Tree`, `Photo Christmas Tree` |
| `/zh/3d-christmas-card` | 中文 | 中文贺卡页：`3D 圣诞电子贺卡在线定制`、`3D 圣诞节电子贺卡` |
| `/zh/christmas-tree-album` | 中文 | 中文照片树页：`3D 圣诞树照片相册`、`可以挂照片的圣诞树` |
| `/deco-my-tree-alternative`、`/digital-gift-card-wrapper` | — | 旧专题 301 重定向至 `/3d-christmas-card` |
| `/zh/friend-wish-tree` | — | 旧专题 301 重定向至 `/zh/3d-christmas-card` |
| `/pricing`、`/zh/pricing` | 英/中 | 公开定价与充值页，10、30、100 积分三个固定套餐，姓名烟花 10 分、圣诞精致版 30 分，含 Service/OfferCatalog（按页面主币种） + FAQPage JSON-LD |
| `/terms`、`/zh/terms` | 英/中 | 服务条款：服务说明、额度、价格与计费、支付、退款政策、行为规范、免责与责任限制 |
| `/privacy`、`/zh/privacy` | 英/中 | 隐私政策，含邮箱验证、积分会话、设备标识、服务商、保留期限与数据权利 |
| `/admin/feedback` | 中 | 站长留言管理页（`noindex`、不在 sitemap；数据接口需 `FEEDBACK_ADMIN_KEY`，支持筛选全部/已隐藏、隐藏/恢复、删除） |
| `/sitemap.xml` & `/robots.txt` | 自动 | 自动按当前域名动态输出全站 Sitemap（含 `xhtml:link hreflang`）并禁止收录 `/c/` 私人收礼页 |
| `/c/:id` | 动态 | 按卡片数据选择收礼页。元旦链接预览显示通用封面，正文留在卡内。有效短链包含 `noindex, nofollow`，任何拿到链接的人均可查看 |

---

## 二、 本地一键启动预览（零依赖，无需 `npm install`）

推荐使用 **Node.js 24**，进入项目目录后运行

```bash
npm run dev
```

开发服务会在服务端源码变动时自动重启，刷新浏览器即可看到改动。打开终端打印的本地地址（默认 `http://127.0.0.1:8787/zh` 为中文页），点击「预览动画」或「制作我的贺卡」。本地生成的链接与扫码海报指向本地服务器。对外分享时请在已部署的域名下制卡。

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
- **圣诞贺卡**由 `src/christmas.js` 加载 `public/index.html`，使用 `public/christmas.css` 和全站共用的 `public/site.css`。英文 `/christmas` 与中文 `/zh/christmas` 可加 `#write`、`#photos`、`#music`、`#letter` 或 `#preview` 直达制作步骤或预览，打开后恢复简洁地址。旧制卡入口、离线收礼链接及支付回跳仍可使用。
- **动画**由 `app.js` 和 `night.js` 控制。轻点封面翻开贺卡，三秒倒数后烟花汇成 2027，祝福和署名逐行出现。点夜空可加放烟花，可暂停、静音和重播。系统开启减弱动效时直接显示祝福。页面隐藏、舞台离开视口或打开对话框时暂停绘制。
- **制作与分享**由 `studio.js` 负责。可写 80 字祝福、600 字长信和添加至多 3 张照片，免费且无需登录。预览留在本机，生成链接时才上传照片和内容。可复制链接、保存 1080 × 1920 扫码海报，支持浏览器原生分享。收礼人读信、看照片后可回赠，浏览器允许时自动对调双方称呼。
- **历史兼容**由 `src/worker.js` 按 `payload_json.occasion` 分流，只有 `ny2027` 使用元旦收礼页。没有该字段的卡继续使用 `public/index.html` 中的圣诞应用，中文静态文案由 `src/home-i18n.js` 提供。两端共用 `public/qr.js` 和 `winter-letter-my-cards`，无需迁移数据库。

---

### 元旦姓名烟花与积分

首页「预览动画」用示例姓名演示烟花。打开 `/zh#write`，填写收件人，选择「姓名烟花」即可免费预览自己的版本。从首页「定价」或编辑器的余额入口可查询和充值。收件人可以回赠，也可以点「我也送一场烟花」另做一张。转送只带入本人的署名，收件人、私信、照片和付费效果均不沿用。

- 标准贺卡和收件人观看免费。姓名烟花每生成一个新链接消耗 10 积分。每笔订单可选一个积分包，10 分（¥6.68 / $1.00）、30 分（¥20.03 / $3.00）或 100 分（¥66.76 / $10.00），一次性付款，无订阅。
- 首页与圣诞编辑器的「定价」（Pricing）入口统一进入 `/zh/pricing` 或 `/pricing`。收据邮箱用于订单与找回，无需验证即可购买并在原浏览器使用。旧入口 `#points` 仍可打开定价页。换设备、退出或清除 Cookie 后点「找回积分」，验证收据邮箱合并余额，草稿、照片与本机制卡记录不会跨设备同步。
- 收银台返回定价页后通过 `?points=订单号` 核对当前会话的订单。从元旦编辑器进入时用 IndexedDB 还原本地草稿。生成链接需主动确认，`POST /api/cards` 以积分账户和请求编号去重，在 D1 事务中扣分并存卡。若扣分后网络中断，可原样重试或在同一标签页刷新，按请求编号找回已生成的链接。
- 本机 localhost 或 127.0.0.1 可用 mock 测试。使用 Waffo 需配置商户和回调密钥，并为在售积分包绑定对应商品。定价页会禁用缺少配置的套餐，不影响已有积分的使用或找回。Stripe 沿用支付和回调密钥。未配置支付服务时线上积分充值关闭。
- 在 `/admin/ny2027` 输入现有 `FEEDBACK_ADMIN_KEY` 查看近 1、7、30 或 90 天汇总。可用请求头 `X-Admin-Key` 查询 `/api/ny/stats?days=7`。前端只上报预览类型和分享、拆封、回赠、转送操作，制卡与付款由服务端记录。仅主动打开计入收件人数，按匿名浏览器去重并排除发卡者，模拟订单单列。分享操作无法证明消息送达。

#### 找回积分（仅此操作需要验证码）

- 运行 `npm run dev` 后，验证码只显示在启动服务的终端。使用 `npx wrangler dev --local --var NY_EMAIL_FROM:verify@notify.example.org` 可测试实际 Worker 绑定，模拟邮件路径见 Wrangler 输出。两种方式均不寄出真实邮件。
- 正式环境需在 [Cloudflare Email Sending](https://developers.cloudflare.com/email-service/get-started/send-emails/) 启用发信域名。给任意用户投递验证码需要 Workers Paid，[免费计划只支持账户内已验证的收件地址](https://developers.cloudflare.com/email-service/)。在 Worker 环境变量中设置该域名下的 `NY_EMAIL_FROM` 发信地址。`wrangler.toml` 绑定名为 `NY_EMAIL`，使用 [Workers 发信接口](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/)。未配置发信地址或发送请求失败时返回 503，正常购买与使用积分不受影响。
- `POST /api/ny/request-code` 接收 `email` 和 `lang`。`POST /api/ny/verify` 在发起请求的浏览器中核对邮箱和 6 位验证码。验证码 10 分钟有效，单次使用，最多尝试 5 次。未完成验证时重发间隔 60 秒，重发成功后本浏览器的旧码失效。每小时每个邮箱最多请求发送 5 次，每个 IP 最多 30 次，投递失败也计入限额。验证码和登录凭据仅以摘要入库。
- `GET /api/ny/wallet` 无会话返回 `points: null`，首次下单后返回余额、邮箱、`guest` 和 `walletId`。免验证会话最长 1 年，验证邮箱后会话最长 30 天。`POST /api/ny/logout` 撤销当前会话。有会话时下单或扣分需传对应 `walletId`，服务端拒绝错用其他账户。

#### 旧余额归集

免验证订单由 `ny_guest_orders` 关联到独立会话。填写同一邮箱不会获得其他订单的访问权。找回时在一个事务中撤销该邮箱的免验证会话，合并相应订单（含待付款）和已扣积分，保留原有验证会话。

验证账户按去除首尾空格并转成小写后的邮箱汇总已支付的 `ny_points` 订单，再减去旧消费和新的 `ny_wallet_spends` 流水。首次验证时自动创建 `ny_wallets` 记录。旧版 `ny_spends` 只记录设备，若同一设备用过多个邮箱，则按付款先后抵扣，付款时间相同按订单号排序。归入各邮箱的旧消费只记入一次 `legacy_debit`，保留旧流水供核对。无需手动导入余额。

---

## 五、全站积分与圣诞精致版

新订单只出售 `ny_points`，下单接口的 `quantity` 仅接受 1、3、10，分别对应 10、30、100 分三个固定积分包。各档总价由 `src/new-year-offer.js` 的 `pointPacks` 独立定义，人民币价格按 Waffo 商品逐档录入。修改商品价格时需同步更新这份价格表。旧页面提交的 `expectedAmount` 与现价不一致会返回 `409 price_changed`，不会创建订单。圣诞精致版单张消耗 30 分。圣诞编辑器在新标签页打开定价页，预选能补足差额的最小积分包，返回原标签页确认后再发布。原有圣诞额度优先使用，历史订单仍可到账。

**免费 vs 精致版**

| 能力 | 免费版 | 精致版（30 积分或 1 次原有额度） |
| :--- | :--- | :--- |
| 主题 | 经典红绿金 | 全部 4 套（冰雪蓝银 / 粉金梦幻 / 极光流金） |
| 照片 | 最多发布 3 张 | 最多 12 张 |
| 收礼页角标 | 底部显示「用 悦笺 制作 · 我也做一张」 | 自动去掉 |
| 同一张卡改文案重发 | — | 素材（主题 + 照片）不变时不重复扣额度 |

**实现要点**

- **匿名身份**：`GET /api/wallet` 首次访问时下发 `wl_did` Cookie（`HttpOnly; SameSite=Lax; Secure; Max-Age=1 年`），额度记在服务端 D1 账本里，不在 localStorage。
- **历史额度账本**：`credit_grants`（订单幂等发放）+ `card_unlocks`（每张精致卡消耗 1 次，以 `card_id` 为主键）；余额 = 已发放 − 已消耗，扣减用单条 `INSERT … SELECT … WHERE 余额 > 已用` 原子完成。
- **发布校验**：`POST /api/cards` 按主题和照片数量判断圣诞精致版。扣分时传 `walletId`、`expectedPoints`、`requestId`，余额不足返回 402。未明确确认扣分时只允许使用旧额度。同设备的圣诞卡带 `reuse` 且主题与照片未变时免扣。
- **支付**：`POST /api/orders` 创建订单并返回收银台地址。通道优先级：`PAY_PROVIDER` 指定 > **Waffo Pancake**（配置了 `WAFFO_MERCHANT_ID` + `WAFFO_PRIVATE_KEY`）> Stripe（配置了 `STRIPE_SECRET_KEY`）> 内置模拟收银台 `/pay/mock`（测试用，不真实扣款）。
  - **Waffo Pancake**：Worker 内用 Web Crypto 实现 RSA-SHA256 请求签名（`METHOD\nPATH\nTIMESTAMP\nBASE64(SHA256(BODY))`），调用 `POST /v1/actions/checkout/create-session` 创建收银台（金额用 `priceSnapshot` 由服务端锁定，币种 zh→CNY / en→USD，`metadata.orderId` 透传）；`POST /api/webhooks/waffo` 用 Dashboard 的 Webhook Public Key 校验 `X-Waffo-Signature`（`t=<ms>,v1=<b64>`，签名原文 `${t}.${rawBody}`，容忍 45 分钟重试），`order.completed` 幂等入账。
  - **Stripe**：配置 `STRIPE_SECRET_KEY` 后自动走 Stripe Checkout，`POST /api/webhooks/stripe` 验签后幂等入账。

**上线收款（Waffo Pancake，推荐）**

> Waffo 店铺审核（Business Details / KYB，约 1–3 个工作日）硬性要求：免登录可见的**独立定价页**（方案名、价格、计费周期、是否自动续费、包含功能）、完整的**服务条款 + 隐私政策**、**页脚法务链接与客服邮箱**（当前为 `support@yayble.com`，需与审核邮箱一致）。这些页面已内置在 `/pricing`、`/terms`、`/privacy` 及 `/zh/*` 版本，并已加入 sitemap、首页页脚、付费墙与 SEO 专题页页脚。店铺「输入网址自动创建」会读取线上定价页，因此需先部署站点再一键导入，导入后核对积分商品与双币种价格。
>
> 积分包总价、积分数量和扣分标准都在 `src/new-year-offer.js`。修改时请一并核对 Waffo 商品、页面文案、测试及本说明。

1. 在 Waffo Dashboard → **API & Development** 创建 API Key，拿到 `Merchant ID`（`MER_...`）和 RSA 私钥（PEM）。
2. 在 **Products** 核对 10、30、100 积分三个一次性商品。服务端按所选套餐指定商品，并用 `priceSnapshot` 锁定该币种的整包价格。已将原商品改名为积分包的店铺无需重建商品。

   | 积分包 | 独立商品变量 | 悦笺现有变量（原商品已改名） |
   | --- | --- | --- |
   | 10 | `WAFFO_PRODUCT_POINTS_10` | `WAFFO_PRODUCT_SINGLE` |
   | 30 | `WAFFO_PRODUCT_POINTS_30` | `WAFFO_PRODUCT_PACK5` |
   | 100 | `WAFFO_PRODUCT_POINTS_100` | `WAFFO_PRODUCT_PACK10` |

   Worker 依次读取对应档位的独立商品变量、通用积分商品 `WAFFO_PRODUCT_POINTS`、表中对应的原变量。最后一项仅在 `WAFFO_RENAMED_POINTS_PRODUCTS="1"` 时生效。悦笺已核对三档商品 ID，`wrangler.toml` 已启用该选项并保留控制台上的变量。其他店铺若仍用旧商品销售贺卡次数，应移除此选项并配置独立积分商品。

3. 在 **Settings → Webhooks** 添加 HTTP Webhook：`https://yayble.com/api/webhooks/waffo`，勾选 `order.completed`，复制页面上的 **Webhook Public Key**（测试 / 生产各一把）。
4. 新店铺配置密钥和三个商品 ID。已有有效绑定的店铺可跳过对应配置。

```bash
npx wrangler secret put WAFFO_MERCHANT_ID          # MER_...
npx wrangler secret put WAFFO_PRIVATE_KEY          # -----BEGIN PRIVATE KEY----- 整段
npx wrangler secret put WAFFO_PRODUCT_POINTS_10    # PROD_... 10 积分
npx wrangler secret put WAFFO_PRODUCT_POINTS_30    # PROD_... 30 积分
npx wrangler secret put WAFFO_PRODUCT_POINTS_100   # PROD_... 100 积分
npx wrangler secret put WAFFO_WEBHOOK_PUBLIC_KEY   # Dashboard 上的 Webhook Public Key
npx wrangler deploy
```

> 若返回 `503 product_not_configured`，检查所选档位的商品绑定。若返回 `503 webhook_not_configured`，检查回调验签密钥。以上检查都在写入订单前完成。
>
> 可选：`WAFFO_STORE_ID`（校验事件 `storeId` 归属）、`WAFFO_ENV`（`test` / `prod`，校验事件 `mode`）、`WAFFO_BASE_URL`（默认 `https://api.waffo.ai`）。本地联调测试模式时可直接用环境变量启动：`WAFFO_MERCHANT_ID=... WAFFO_PRIVATE_KEY=... WAFFO_PRODUCT_POINTS=... WAFFO_WEBHOOK_PUBLIC_KEY=... npm run dev`（`scripts/dev-server.mjs` 会透传这些变量）。
>
> 模拟积分支付只允许本机使用。生产环境请配置 Waffo 或 Stripe。Waffo 付款后返回 `/pricing?points=订单号` 或中文对应页，前端轮询到账状态。未确认时请重新查询，避免重复付款。

---

## 六、首页留言板（反馈 / 问题上报）

从元旦首页页脚进入留言板（中文 `/zh/christmas#homeFeedback`，英文 `/christmas#homeFeedback`）。圣诞页底部保留留言表单和公开留言列表。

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
