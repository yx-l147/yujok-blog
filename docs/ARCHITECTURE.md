# Architecture Diagrams (v3.0 SBW-HF)

## 1. 全站系统、分形数理内核与构建拓扑（System, Fractal Kernel & Build Pipeline）

```mermaid
flowchart TB
    subgraph Authors["内容与个人数据层"]
        MD["src/content/ (Markdown + Frontmatter + LaTeX)"]
        WR["src/data/weread/shelf.json (416 藏书 / 5418 划线 / 301 日时长)"]
        BGM["src/data/bangumi.json (fetch-bangumi.mjs 快照)"]
        SCH["src/data/schedule.ts (学期课程数据)"]
    end

    subgraph Kernel["SBW-HF 统一分形数理与声学层"]
        Math["src/features/math/fractalHarmonics.ts (Stern-Brocot / Poincare / Apollonian / Hopf / Weierstrass / Hilbert / Hurst R/S)"]
        Chamber["src/features/audio/chamberEngine.ts (Fletcher 刚性弦 PDE + Weierstrass 分形谱 + Sturmian/Thue-Morse 1:2:4 自相似赋格)"]
    end

    subgraph Core["纯前端数据与状态能力层"]
        Parser["src/utils/markdown.ts (Frontmatter + marked + KaTeX)"]
        Index["src/data/contentIndex.ts (Vite glob 聚合 + 知识图谱构图)"]
        Search["src/utils/search.ts (Index Nominum 全站即时检索)"]
        Store["src/features/progress/useBlogStore.ts (Zustand + LocalStorage 主题、收藏与批注)"]
    end

    subgraph Views["世界级编辑版式与可交互数学仪器层"]
        Home["HomePage → AstrolabeFolioSeal → Overture · 八幅生成画与近作乐谱"]
        Player["MusicPlayer (三声部赋格乐谱 + 泛音分形维数 D 选择 + 8 键纯律古钢琴)"]
        ReadingUi["AppLayout 顶部进度游丝 + ReadingToolbar + PostPage 印本尾署 & WalineSection (comment.yujok.com)"]
        Atlas["AtlasPage + BlogConstellationGraph (庞加莱双曲正交测地圆盘 × 力导星盘)"]
        Reading["BookPage (典藏双展台 + BabelSpineOrgan 魏尔斯特拉斯/希尔伯特双流形 + ReadingObservatoryViz 南丁格尔玫瑰与 Hurst 计量)"]
        Life["PostsPage (左右交替画刊) + BangumiPage + SchedulePage + AboutPage"]
    end

    Authors --> Parser & Index
    Octave["octave.ts · 纯律八音与发表日映射"]
    Notes["useBookNotes.tsx · 按需读取公开划线"]
    WR --> Notes --> Search & Reading
    Math --> Octave --> Home & Player & Reading
    Math --> Chamber & Home & Atlas & Reading
    Index --> Search & Views
    Chamber --> Home & Player
    Store --> Views
    ReadingUi --> Reading
```

## 2. 领域实体模型（Domain Model）

```mermaid
erDiagram
    POST {
        string slug PK
        string title
        string published
        string category
        string[] tags
    }
    THOUGHT {
        string slug PK
        string title
        string published
        string series
        string[] tags
    }
    BOOK_ITEM {
        string bookId PK
        string title
        string author
        string status
        number progress
        number readTime
    }
    BOOK_REVIEW {
        string slug PK
        string bookId FK
        string title
        number rating
        string[] topics
    }
    BOOK_NOTE {
        string bookId FK
        string text
        string chapter
    }

    BOOK_ITEM ||--o| BOOK_REVIEW : "enriched by bookId"
    BOOK_ITEM ||--o{ BOOK_NOTE : "contains highlights"
```

## 首页与数据加载 · 2026-12-15

- 首页由 Overture 管理天空、远山、谷雾、近山与余光。horizon.ts 负责取样，尺寸或音色维数改变时由近到远计算可见像素，同步存下昼夜两套山体像素和地平线。切换主题仅替换色版、天空和雾，保留视口和画幅。画室通过独立对话框展示八幅分形。
- HomePage 按发表日倒序收录至多八篇近作。octave.ts 供键盘、书库、近作、文章和偶得共用。chamberEngine 每次发音更新 attackId，让相同音高也能重新触发光。停止连奏或离开首页会取消待发音符。
- Vite 的 shelfCatalog 只读 shelf.json，将目录、公开划线数与带内容哈希的划线 URL 交给 contentIndex。开发服务器与静态构建使用同一路径。书架、单书和检索通过 useBookNotes 共享一次请求，失败可重试。划线仍是公开静态数据。Waline 在评论组件挂载后加载。

### 动效的生命周期

- 近作标题悬停与聚焦从 HomePage 传递音级。试奏时 chamberEngine 发出 attackId 和音程，Overture 只在发音或预览时绘制山脊光，再由浏览器渐隐。光效和视差跟随系统减少动态设置。雾用合成层平移，画室打开时暂停。
- 画室挂载期间由 GenerativeSilkCanvas 绘制。单步时间最多 50 ms，速度为 0.86 加频谱分箱均值的 1.2 倍。关闭画室后解除监听和动画。liveOrbit 和 ParticleManifoldCanvas 保留旧版实验源码，当前页面均不加载。
- App 使用 React Router 数据路由。AppLayout 负责 ScrollRestoration，motion.tsx 负责路由与同页视图过渡。标题按目标路径配对，书封按书籍 ID 配对。每项界面选择最多在内存保留 16 个历史位置，返回时可恢复画室作品、谱面和所选音符等。音频播放状态和每帧粒子没有写入历史。
