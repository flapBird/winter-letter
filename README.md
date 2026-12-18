# 悦笺 · Yayble（单 Cloudflare Worker 全栈 + 双语 SEO 部署包）

> **品牌**：主域 `yayble.com`，中文名「悦笺」，英文名 Yayble；**圣诞季主题名「冬夜来信 / Winter Night Letters」**（首页徽标、页脚季节标识与中文首页 SEO 标题使用，后续情人节、母亲节、生日等节日按同样方式加主题名，不改主品牌）。代码里的技术标识（Worker 名 `winter-letter`、D1 库名 `winter-letter-db`、`localStorage` 键 `winter-letter-*`）保持不变，不影响已部署资源与老用户数据。
>
> **架构说明**：采用 Cloudflare 官方最新 **Workers + Static Assets (`run_worker_first`)** 单体架构——**只需部署这一个 Worker，无需再额外部署 Cloudflare Pages**。全站静态页、云端 API、短链预注入与全套双语 SEO 落地页全部在一个 Worker 内完成。

---

## 一、 全站路由与 SEO 矩阵

| 路由路径 | 语言 | 定位与核心词 |
| :--- | :--- | :--- |
| `/` | 自动识别 | 按 `Accept-Language` 自动输出纯净英文或中文 TDK（Googlebot 默认抓纯英文 TDK） |
| `/en` | 英文 | 英文独立首页：`Interactive 3D Christmas Card with Music & Photos` |
| `/zh` | 中文 | 中文独立首页：`悦笺 · 圣诞季「冬夜来信」｜3D 圣诞树互动电子贺卡` |
| `/3d-christmas-card` | 英文 | 核心主词页：`Interactive 3D Christmas Card`, `Send 3D Christmas Card as a Link` |
| `/online-christmas-tree` | 英文 | 照片树页：`Online Photo Christmas Tree`, `Photo Christmas Tree` |
| `/zh/3d-christmas-card` | 中文 | 中文贺卡页：`3D 圣诞电子贺卡在线定制`、`3D 圣诞节电子贺卡` |
| `/zh/christmas-tree-album` | 中文 | 中文照片树页：`3D 圣诞树照片相册`、`可以挂照片的圣诞树` |
| `/deco-my-tree-alternative`、`/digital-gift-card-wrapper` | — | 旧专题 301 重定向至 `/3d-christmas-card` |
| `/zh/friend-wish-tree` | — | 旧专题 301 重定向至 `/zh/3d-christmas-card` |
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

- **可滚动首页（制卡人视角）**：首屏保留可点击的 3D 烫金贺卡，下滑依次为「三步玩法」「玩法亮点」「双向互寄闭环」「适用场景」「专题指南」「我制作的贺卡」「常见问题」「底部 CTA + 页脚」；真实收礼短链 `/c/:id`、开卡后、打开抽屉/弹窗时自动让位，保持纯净收礼页。
- **移动端**：单列步骤/FAQ、两列亮点/场景、吸顶窄导航（滚过首屏后隐藏视角切换）、无横向溢出；`375×667` 等矮屏自动收起首屏描述。
- **增长细节**：分享弹窗新增「系统分享 / WhatsApp / Telegram / 邮件 / 短信」快捷分享；封存成功的贺卡会记入浏览器本地「我制作的贺卡」，丢链接可找回；收礼人一键回赠自动预填收件人与署名；首页 FAQ 同步输出 `FAQPage` JSON-LD。

---

## 五、精致版付费（单张解锁 + 节日包 10 张）

只保留两个收费点，全部围绕「精致版素材」：**编辑时可自由预览全部主题与最多 12 张照片，只在点「生成收礼链接」时校验**。

| SKU | 内容 | 中文价 | 英文价 |
| :--- | :--- | :--- | :--- |
| `single` | 1 次精致版解锁（解锁当前这 1 张贺卡） | ¥9.9 | $1.99 |
| `pack10` | 10 次精致版解锁（节日包） | ¥59 | $12.99 |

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

1. 在 Waffo Dashboard → **API & Development** 创建 API Key，拿到 `Merchant ID`（`MER_...`）和 RSA 私钥（PEM）。
2. 在 **Products** 建两个一次性（One-time）产品：`单张精致版解锁`、`节日包 · 10 张`，各填一个展示价即可（实际扣款金额由服务端 `priceSnapshot` 按价目表锁定：¥9.9 / $1.99、¥59 / $12.99）。
3. 在 **Settings → Webhooks** 添加 HTTP Webhook：`https://yayble.com/api/webhooks/waffo`，勾选 `order.completed`，复制页面上的 **Webhook Public Key**（测试 / 生产各一把）。
4. 配置密钥并部署：

```bash
npx wrangler secret put WAFFO_MERCHANT_ID          # MER_...
npx wrangler secret put WAFFO_PRIVATE_KEY          # -----BEGIN PRIVATE KEY----- 整段
npx wrangler secret put WAFFO_PRODUCT_SINGLE       # PROD_... 单张解锁（或只配通用 WAFFO_PRODUCT_ID）
npx wrangler secret put WAFFO_PRODUCT_PACK10       # PROD_... 节日包
npx wrangler secret put WAFFO_WEBHOOK_PUBLIC_KEY   # Dashboard 上的 Webhook Public Key
npx wrangler deploy
```

> 可选：`WAFFO_STORE_ID`（校验事件 `storeId` 归属）、`WAFFO_ENV`（`test` / `prod`，校验事件 `mode`）、`WAFFO_BASE_URL`（默认 `https://api.waffo.ai`）。本地联调测试模式时可直接用环境变量启动：`WAFFO_MERCHANT_ID=... WAFFO_PRIVATE_KEY=... npm run dev`（`scripts/dev-server.mjs` 会透传这些变量）。
>
> 注意：不配置任何支付密钥时，任何人访问 `/pay/mock` 都能免费「模拟支付成功」，**正式上线前务必配置 Waffo Pancake（或 Stripe）**。Waffo 收银台没有 `cancelUrl`，买家关闭收银台不会自动跳回，需要自己返回站点；付款成功后在收银台成功页点 **Done** 才会跳到 `successUrl`（`/?paid=1&order=...`），前端会轮询订单状态约 30 秒等待 Webhook 入账。本地 `npm run dev` 下订单与额度保存在 `.local-db/db.json`。
