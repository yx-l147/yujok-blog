# PLAN.md — 架构演进与迭代路线

## Completed Milestones

- [x] **v2.0 彻底重构、框架独立与博客本位适配（2026-11）**
  - 清理遗留断链 worktree、104 MB 冗余未引用大图及所有 Fuwari / Astro / Svelte / Stylus / Tailwind 残留代码。
  - 全原创构建 `React 19 + TypeScript + Vite 6` 静态应用，借鉴并贴合个人博客语境适配 **Nocturne & Vellum Paper** 双主题设计系统：保留微交互点阵（`SubtleDotCanvas`）、锐利 `1px` 建筑排版与昼/夜可读性，移除不合时宜的声学比例/仪器隐喻与 AI 聊天冗余。
  - 完整迁回真实内容资产：`倦怠.md`、`雨夜-流星.md`（含配图）、`路旁.md`、`coding-and-writing.md`、`reading-thoughts.md`、`one-hundred-years-of-solitude.md`、`about.md`、`shelf.json`（416 书 / 5,418 划线 / 326 天阅读记录）、`schedule.ts`、`avatar.jpg` 及全套 favicon。
  - 实现首页个人引言 + 阅读/生活三栏卡片 + 年表时间线、`d3-force` 关联星图、补全 `scripts/new-thought.js`、增加构建期静态 `rss.xml` / `robots.txt` / `search-index.json` 生成器与 `fetch-bangumi.mjs`。

## Upcoming Roadmap

- [ ] **v2.1 内容扩充**
  - 迁入新写的算法竞赛题解与工程思考长文（归档于 `src/content/posts/`，配齐 KaTeX 推导）。
  - 利用 `npm run draft-book-reviews` 为更多已读书籍补充长篇书评。
- [ ] **v2.2 新学期时刻表切换**
  - 更新 `src/data/schedule.ts` 对应新学期课表周次与课程列表。
- [ ] **v2.3 Bangumi 自动化同步**
  - 在 GitHub Actions 接入定期运行 `npm run fetch-bangumi` 并自动提交 `src/data/bangumi.json`。
