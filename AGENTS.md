# AGENTS.md — yujok Personal Blog AI 工程宪章 (v3.0 SBW-HF)

> 遵循 **Map, not Manual** 原则：面向所有协作 Agent 的高信噪比工程边界、数理公理、审美门禁与内容契约索引。

---

## 1. Architecture Map（全站架构速览）

- **项目**：`yujok-blog` v3.0（融合 **SBW-HF 统一分形数理声学理论** 与 **Linear / Stripe Press / Geist / Rauno / Craig Mod 世界顶级编辑审美** 的原创个人数字花园）
- **技术栈**：`React 19` + `TypeScript` + `Vite 6` + `React Router 7` + `Zustand 5` + `d3-force/zoom` + `marked` + `katex` + 零依赖 `fractalHarmonics.ts` & `Web Audio API`

```mermaid
flowchart LR
    Content["src/content/ (posts / thoughts / book-reviews / spec)"] --> Index["src/data/contentIndex.ts (Vite glob + Markdown/KaTeX)"]
    WeRead["src/data/weread/shelf.json (416 books / 5,418 notes / 301-day log)"] --> Index
    Life["schedule.ts & bangumi.json"] --> Index

    Math["src/features/math/fractalHarmonics.ts (Stern-Brocot / Poincare / Apollonian / Hopf / Weierstrass / Hilbert / Hurst)"] --> Chamber
    Math --> Viz
    Chamber["src/features/audio/chamberEngine.ts (Fletcher Stiff-String + Weierstrass PSD + Sturmian/Thue-Morse 1:2:4 Canon)"] --> UI

    Index --> UI["Editorial Pages (Home / Posts / Thoughts / Book 3-Stage / Archive / Atlas / Bangumi / Schedule / About)"]
    UI --> Viz["AstrolabeFolioSeal & BabelSpineOrgan & ReadingObservatoryViz & BlogConstellationGraph & MusicPlayer & WalineSection (comment.yujok.com)"]
    Vite["vite.config.ts (/__bgm_live 代理 + closeBundle 生成 rss/robots/search-index)"] --> Dist["dist/ 静态产物"]
```

### 权威文档索引（Progressive Disclosure · 修改前必读）

| 主题 | 权威文档路径 | 何时必须先读 |
|---|---|---|
| **分形数理声学与几何推导白皮书** | [`docs/FRACTAL_HARMONIC_THEORY.md`](./docs/FRACTAL_HARMONIC_THEORY.md) | 改动任何图形流形、纯律比例、泛音合成、卡农对位或时间序列计量前 |
| **世界顶级设计调研与审美工程规范** | [`docs/AESTHETIC_BENCHMARKS.md`](./docs/AESTHETIC_BENCHMARKS.md) | 改动任何色彩明度、字体排版、边框光学、留白比例或微交互动效前 |
| **系统架构与领域模型图集** | [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) | 新增模块或数据流变更后同步更新 |
| **视觉组件细节约束** | [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) | 新增页面或基础 UI 组件时 |
| **内容撰写与同步管道** | [`docs/DATA_INGESTION.md`](./docs/DATA_INGESTION.md) | 同步微信读书、Bangumi 或撰写新文稿时 |

---

## 2. Commands & Gates（环境与门禁）

- **PowerShell 规范**：Windows PowerShell 5 禁止使用 `&&`，串联命令一律使用 `;`。
- **常用命令**（[`package.json`](./package.json)）：
  - `npm run dev`：启动本地 Vite 开发服务器（挂载 `/__bgm_live` 代理）。
  - **`npm run build`**（修改必跑门禁）：`tsc --noEmit -p tsconfig.json && vite build`（自动生成 `dist/rss.xml`、`dist/robots.txt`、`dist/search-index.json`）。
  - `node "D:\文件\美学与设计\musicdesignskill\scripts\audit_aesthetic_gates.mjs" "D:\文件\myblog"`：运行静态审美与声学红线门禁。

---

## 3. Hard Guardrails（不可妥协约束）

1. **真实个人资产零误删**：严禁未经授权删除或篡改 `src/content/posts/`、`src/content/thoughts/`、`src/content/book-reviews/one-hundred-years-of-solitude.md`、`src/data/weread/shelf.json`、`src/data/schedule.ts` 及 `public/avatar.jpg`。
2. **数学诚实性（Zero Fake Procedural Slop）**：严禁使用线性模运算伪造锯齿高度（如 `(i * 17) % 19`）或随意画无解析意义的装饰线；所有可视化与声学合成必须溯源至 [`docs/FRACTAL_HARMONIC_THEORY.md`](./docs/FRACTAL_HARMONIC_THEORY.md) 的精确方程。
3. **零位移锁定与昼/夜 0ms 原子切换**：所有动态多模态组件（星盘、书库预览条、乐谱台）须锁定刚性尺寸（`dx=0, dy=0, dw=0, dh=0`）；`html, body` 严禁声明背景过渡，保证昼夜双主题 `0ms` 同步切换。
4. **实机闭环验收**：每次改动均须通过静态审美审计、`npm run build` 零报错及 `1440×1080` 昼夜双主题浏览器真实截图逐像素核验，汇报前必须关闭临时 Vite 服务。
