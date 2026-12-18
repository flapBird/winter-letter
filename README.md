# 冬日贺卡 · Winter Card（单 Cloudflare Worker 全栈 + 双语 SEO 部署包）

> **架构说明**：采用 Cloudflare 官方最新 **Workers + Static Assets (`run_worker_first`)** 单体架构——**只需部署这一个 Worker，无需再额外部署 Cloudflare Pages**。全站静态页、云端 API、短链预注入与全套双语 SEO 落地页全部在一个 Worker 内完成。

---

## 一、 全站路由与 SEO 矩阵

| 路由路径 | 语言 | 定位与核心词 |
| :--- | :--- | :--- |
| `/` | 自动识别 | 按 `Accept-Language` 自动输出纯净英文或中文 TDK（Googlebot 默认抓纯英文 TDK） |
| `/en` | 英文 | 英文独立首页：`Interactive 3D Christmas Card with Music & Photos` |
| `/zh` | 中文 | 中文独立首页：`冬日贺卡 · 3D 圣诞树互动电子贺卡` |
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
