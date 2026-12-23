# 悦笺 · Yayble（单 Cloudflare Worker 全栈 + 双语 SEO 部署包）

> **品牌**：主域 `yayble.com`，中文名「悦笺」，英文名 Yayble；**圣诞季主题名「冬夜来信 / Winter Night Letters」**（仅用于首页徽标、页脚季节标识与页面内文案，后续情人节、母亲节、生日等节日按同样方式加主题名，不改主品牌）。首页 TDK 只写「品牌 + 通用 3D 电子贺卡」，季节性大词由 `/3d-christmas-card` 等专题页承接，便于后续扩展新年、生日等场景。代码里的技术标识（Worker 名 `winter-letter`、D1 库名 `winter-letter-db`、`localStorage` 键 `winter-letter-*`）保持不变，不影响已部署资源与老用户数据。
>
> **架构说明**：采用 Cloudflare 官方最新 **Workers + Static Assets (`run_worker_first`)** 单体架构——**只需部署这一个 Worker，无需再额外部署 Cloudflare Pages**。全站静态页、云端 API、短链预注入与全套双语 SEO 落地页全部在一个 Worker 内完成。

---

## 一、 全站路由与 SEO 矩阵

| 路由路径 | 语言 | 定位与核心词 |
| :--- | :--- | :--- |
| `/` | 英文（默认） | **唯一英文首页**：服务端直接输出完整英文正文（H1 / 按钮 / 三步玩法 / 亮点 / FAQ / 页脚，不依赖 JS），英文 TDK / Canonical 指向 `/`；语言只由路径决定，`?lang=zh`、`?lang=en` 均 301 收口到 `/zh`、`/`（支付回跳参数保留） |
| `/zh` | 中文 | 中文独立首页：服务端把英文静态壳换回纯中文正文（词表 `src/home-i18n.js`），TDK `悦笺 Yayble｜3D 互动电子贺卡：音乐、照片与手写长信` |
| `/en`、`/en/`、`/en/*` | — | 301 到无 `/en` 前缀的英文规范地址（`/en` → `/`、`/en/pricing` → `/pricing`，保留其余查询参数） |
| `/3d-christmas-card` | 英文 | 核心主词页：`Interactive 3D Christmas Card`, `Send 3D Christmas Card as a Link` |
| `/online-christmas-tree` | 英文 | 照片树页：`Online Photo Christmas Tree`, `Photo Christmas Tree` |
| `/zh/3d-christmas-card` | 中文 | 中文贺卡页：`3D 圣诞电子贺卡在线定制`、`3D 圣诞节电子贺卡` |
| `/zh/christmas-tree-album` | 中文 | 中文照片树页：`3D 圣诞树照片相册`、`可以挂照片的圣诞树` |
| `/deco-my-tree-alternative`、`/digital-gift-card-wrapper` | — | 旧专题 301 重定向至 `/3d-christmas-card` |
| `/zh/friend-wish-tree` | — | 旧专题 301 重定向至 `/zh/3d-christmas-card` |
| `/pricing`、`/zh/pricing` | 英/中 | 公开定价页：Free / 单张解锁 ¥19.9·$2.99 / 亲友包 5 张 ¥79·$11.99 / 节日包 ¥119·$17.99（一次性付费、不自动续费、额度不过期），含 Service/OfferCatalog（按页面主币种） + FAQPage JSON-LD |
| `/terms`、`/zh/terms` | 英/中 | 服务条款：服务说明、额度、价格与计费、支付、退款政策、行为规范、免责与责任限制 |
| `/privacy`、`/zh/privacy` | 英/中 | 隐私政策：收集范围、Cookie（`wl_did`）、第三方共享（Waffo / Cloudflare / jsDelivr）、保留期限与数据权利 |
| `/admin/feedback` | 中 | 站长留言管理页（`noindex`、不在 sitemap；数据接口需 `FEEDBACK_ADMIN_KEY`，支持筛选全部/已隐藏、隐藏/恢复、删除） |
| `/sitemap.xml` & `/robots.txt` | 自动 | 自动按当前域名动态输出全站 Sitemap（含 `xhtml:link hreflang`）并禁止收录 `/c/` 私人收礼页 |
| `/c/:id` | 动态 | 私人收礼纯净短链（动态注入专属 OG 分享卡片 + `noindex, nofollow` 保护隐私） |

---

## 二、 本地一键启动预览（零依赖，无需 `npm install`）

确保电脑装有 **Node.js 18+**，进入目录直接运行：

```bash
npm run dev
```

0.2 秒启动 `http://127.0.0.1:8787/`，完整运行 `src/worker.js` + `src/seo-pages.js`，本地即可直接验收全部 SEO 页面、动态 TDK、上传照片与 `/c/:id` 收礼短链！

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

## 四、 首页落地页与增长闭环

- **可滚动首页（制卡人视角）**：首屏保留可点击的 3D 烫金贺卡，下滑时背景 3D 贺卡随滚动淡出、滚过首屏后隐藏画布并暂停渲染；下滑依次为「三步玩法」「玩法亮点」（金色线性图标 + 标题同行）「双向互寄闭环」「适用场景」「专题指南」「我制作的贺卡」「常见问题」「底部 CTA」「留言板 + 页脚」；真实收礼短链 `/c/:id`、开卡后、打开抽屉/弹窗时自动让位，保持纯净收礼页。
- **三步玩法真实截图**：三张步骤图是真实界面截图（定制抽屉 / 封存分享弹窗 / 挂满拍立得的收礼页），按语言切换 `public/img/how-step{1,2,3}-{zh,en}.webp`（900×630，10:7），点击可看大图；重新生成脚本参考 `/tmp/pw/v3/cap-final.mjs`（Playwright 走真实上传→封存→收礼流程后裁切压缩）。
- **底部导航**：三列精简为「探索（页内锚点）/ 专题指南 / 法务与定价（定价与套餐、服务条款、隐私政策）」，底栏仅保留版权与客服邮箱 `support@yayble.com`（移除重复的语言切换与重复 CTA）；底部 CTA 下方增加「查看定价与退款政策 →」入口。
- **移动端**：单列步骤/FAQ、两列亮点/场景、吸顶窄导航（滚过首屏后隐藏视角切换）、无横向溢出；`375×667` 等矮屏自动收起首屏描述。
- **增长细节**：分享弹窗新增「系统分享 / WhatsApp / Telegram / 邮件 / 短信」快捷分享；封存成功的贺卡会记入浏览器本地「我制作的贺卡」，丢链接可找回；收礼人一键回赠自动预填收件人与署名；首页 FAQ 同步输出 `FAQPage` JSON-LD。

---

## 五、精致版付费（单张解锁 + 亲友包 5 张 + 节日包 10 张）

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

首页底部（底部 CTA 与页脚之间）内置上下结构的留言板：上方为留言表单，下方为公开留言列表，方便访客反馈问题与建议。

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
- **注入位置**：首页与收礼短链页在 `public/index.html` 的 `<head>` 内（位于 `<!-- __CF_SEO_HEAD_START__ -->` 之前，因此 `/`、`/zh`、`/c/:id` 的 SEO head 动态注入不会覆盖它）；SEO 专题页与定价/条款/隐私信息页由 `src/seo-pages.js` 导出的 `ANALYTICS_HEAD_HTML` 常量统一注入（`renderSeoLandingPage` 与 `renderInfoShell` 各引用一次）。改统计 ID 时这两处需同步。
- **不注入的页面**：`/admin/feedback` 管理页与 `/pay/mock` 模拟收银台（均为 `noindex` 内部页面）。
- **隐私政策**：`/privacy`、`/zh/privacy` 已同步披露 GA4 与 pvuv.ai 的统计用途、Cookie 说明与选择退出方式（最后更新日期 2026-12-20）。
- **GA4 控制台**：确认已开启「增强型衡量 → 网页浏览量」与数据保留期；如需排除内部流量，在管理后台配置内部流量过滤规则。
