# yujok

> 书写、阅读、数理流形与纯律室内乐。

## 核心特性

- **100% 原创架构与美学**：基于 `React 19 + TypeScript + Vite 6 + Zustand`，零第三方博客主题与 UI 框架包袱，原生手写昼夜光学排版与 Vercel 静态部署配置。
- **数理粒子流形与雪山序幕**：单画布 2,400 粒子「先星尘涡旋散开 → 再引力重聚」流形引擎，覆盖 Clifford 吸引子、Weierstrass 递归枝晶、Kleinian 因陀罗珠、哈密顿水墨流场、朱利亚集、四维环面丝弦、分形焰与黎曼临界线螺线，搭配分形雪山天际线与 120fps 丝滑渲染。
- **Web Audio 纯律室内乐引擎**：原生 Web Audio API 刚性弦泛音合成、Sturmian × Thue–Morse 三声部 1:2:4 卡农、以及首页直接触碰试奏与近作乐谱连奏。
- **文学阅读与私人藏书**：
  - 写作：`src/content/` 原生 Markdown + KaTeX 数学公式支持；
  - 读书：`scripts/fetch-weread.mjs` 自动同步微信读书藏书、热力图与划线，支持跨书随机偶遇书摘展台与长评；
  - 日常与检索：学期课表、全站 `⌘K` 即时检索、Waline 评论区与自动生成的 `rss.xml`。

## 快速开始

```bash
npm install
npm run dev       # 启动本地开发 (http://localhost:5173)
npm run build     # TypeScript 类型检查 + 生产构建 + 生成 rss.xml / search-index.json
npm run preview   # 本地预览生产构建
```

## 常用创作与数据脚本

| 命令 | 说明 |
|---|---|
| `npm run new-post -- my-article` | 在 `src/content/posts/` 创建博文草稿 |
| `npm run new-thought -- idea-slug` | 在 `src/content/thoughts/` 创建「偶得」随笔草稿 |
| `npm run fetch-weread` | 同步微信读书数据至 `src/data/weread/shelf.json` |
| `npm run draft-book-reviews` | 基于书架生成待写书评草稿 |
