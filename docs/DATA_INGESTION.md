# Data Ingestion & Authoring Guide

## 1. Markdown 目录契约（`src/content/`）
- `src/content/posts/*.md`：长篇技术/算法/随笔文章。支持标准 GFM 与 KaTeX 数学公式（`$...$` 与 `$$...$$`）。
- `src/content/thoughts/*.md`：「偶得」短思随笔（推荐保持简短自然段）。
- `src/content/book-reviews/*.md`：通过 `bookId` 与 `shelf.json` 藏书精准关联的个人书评；仅 `draft: false` 会在站点展示。
- `src/content/spec/about.md`：`/about` 页面自我介绍正文。

## 2. 微信读书与 Bangumi 数据同步
- **WeRead（微信读书）**：本地运行 `npm run fetch-weread`（需配置 `.env.local` 中的 `WEREAD_API_KEY`）或由 `.github/workflows/fetch-weread.yml` 每日定时拉取更新 `src/data/weread/shelf.json`；隐私书籍（`secret == 1`）已在提取层自动过滤。
- **Bangumi**：运行 `npm run fetch-bangumi` 更新 `src/data/bangumi.json` 静态快照；在本地 `npm run dev` / `npm run preview` 下，`/bangumi` 页面还可点击按钮经 `/__bgm_live` 实时同步公开收藏。

## 3. 静态分发产物（`vite.config.ts` 自动生成）
每次执行 `npm run build` 时，Vite 插件会自动在 `dist/` 根目录写入：
- `dist/rss.xml`：汇总博文与偶得的标准 RSS 2.0 订阅源；
- `dist/search-index.json`：全站公开索引 JSON；
- `dist/robots.txt`：含 RSS/Sitemap 声明的爬虫协议文件。
