# 世界顶级设计体系调研与审美工程规范
## *Global Enterprise Systems, Fine Art Editorial & Master Personal Blogs Study*

## 首页取舍 · 2026-12-15

- [杉本博司《海景》](https://www.sugimotohiroshi.com/seascapes-1) 中，三幅照片把海天交界放在相近高度，明暗和雾气的差别因此清楚。首页切换八幅图时保持山谷和操作区的位置。
- [LACMA 的 Agnes Martin 回顾展](https://www.lacma.org/art/exhibition/agnes-martin) 里浅色画面上的细线仍有分量。山脊压低反差，星尘沿曲线疏密变化，取消大星标，最亮的轮廓留给轨道。
- [池田亮司《datamatics》](https://www.ryojiikeda.com/project/datamatics/) 把数据同时作为声音与图像的材料。[Whitney Music Box](https://whitneymusicbox.org/) 让运动事件触发音符。本站选取自己的原始材料，让文章发表日、音级与分形亮度互相对应。
- 资料只用于研究。保留原有分形和声学实现，首页引文取自本站正文。下列早期参考矩阵仅供回顾，首页以本文和当前实现为准。

## 1. 全球十大审美标杆解构矩阵（Benchmark Matrix）

| 领域分类 | 标杆站点 / 体系 | 核心审美贡献 | 提炼并落地的工程法则 |
|---|---|---|---|
| **企业软件工艺** | **Linear** (`linear.app`) | LCH 感知均匀暗色阶梯、月光发丝边框、负字距 | 弃用纯黑 `#000`，建立 4 阶蓝黑微光表面梯队；卡片顶边 `inset 0 1px 0 rgba(255,255,255,0.055)` 月光高光；大标题负字距 `-0.022em`；启用 OpenType `cv01, ss03, tnum` |
| **出版级企业设计** | **Stripe Press** (`press.stripe.com`) | 实体精装书脊折痕、烫金矿物墨色、严苛行宽 | 书封叠加 `.book-spine-sheen` 真实书槽高光与折痕阴影；正文严守 `60–65ch` 阅读行宽；层级靠字号对比、斜体与金色细线而非粗黑体堆砌 |
| **精密工业与系统** | **Vercel Geist × Dieter Rams / Teenage Engineering** | “少，但更好”与坐标丝印刻度、等宽遥测 | 所有数字指标强制 `tabular-nums` 零抖动；仪表刻度（Vernier Bezel）每一格均映射真实参数，绝不画无功能的假按钮或假仪表 |
| **国际主义网格** | **Josef Müller-Brockmann** (*Grid Systems*) | 数学模数网格、非对称张力、主动留白 | 全站锚定 `1120px` 容器与非对称黄金分栏（`1.48fr : 0.72fr` / `1fr : 316px`），留白作为结构呼吸层，严禁塞满廉价卡片框 |
| **当代艺术与策展** | **Pentagram** (`pentagram.com`) & **Readymag** | 戏剧性尺度对比、馆藏编号（`№`）、版权尾署 | 引入策展编号 `№ 01 — 04`、首页博尔赫斯双语题铭（Epigraph）及典籍式尾署（Colophon），赋予网页美术馆画册气场 |
| **触觉交互工程** | **Rauno Freiberg** (`rauno.me`) | 交互的隐形细节、物理游标阻尼、微声学反馈 | 星盘外圈搭载可拖拽/滚轮微调的游标刻度（Vernier Scrubber），跨越有理刻度时触发 `-34 dBFS`、`18ms` 木质古钢琴微棘轮声 |
| **极简感知秩序** | **Paco Coursey** (`paco.me`) | 三阶明度低语层级、瀑布流渐入（`--stagger`）、`⌘K` | 文字严格划分为 `--ink`（主文）、`--ink-2`（次要叙述）、`--ink-3`（档案元数据）三级感知对比；区块按 `45ms` 阶差轻盈浮现 |
| **书籍感数字长文** | **Craig Mod** (`craigmod.com`) | 文章即独立印本（Edition）、顶部阅读进度细线 | 长文页与藏书专著页顶部铺设 `1.5px` 金赭色实时阅读进度游丝；文末附手制印本尾记（字数、纯律乐章配比、Stern–Brocot 路径） |
| **冰山边注架构** | **Gwern Branwen** (`gwern.net`) | 边栏旁注（Marginalia）、文献溯源、高信噪比 | 文章页与星图页右侧采用无框 `1px border-left` 开放边注栏，承载目录、关联藏书与数学指标，阅读主视线零干扰 |
| **可交互数学论文** | **Bartosz Ciechanowski** (`ciechanow.ski`) | 图形即推演仪器，参数直连物理/数学方程 | 拒绝静态贴图：星盘、管风琴、希尔伯特书库、双曲星图全部由实时数学方程渲染，鼠标掠过或拨动参数即时改变几何流形与泛音频谱 |

---

## 2. 色彩空间与表面光学规范（LCH Perceptual Surface Ladder）

### 2.1 为什么普通深色模式显得“脏”或“生硬”？
从 Linear 的 LCH 重构与 Stripe Press 的矿物纸墨研究中可得出两条核心定律：
1. **禁止 `#000000` 死黑与高饱和荧光色**：纯黑在 OLED/LCD 上与浅色文字产生刺眼的眩光光渗（Halation）；
2. **禁止厚重弥散投影充当深色层级**：在深色背景下，人眼感知前后关系依靠的是 **微弱的表面明度抬升 + 顶边 1px 镜面微光（Moonlit Top Hairline）**，而非大面积黑影。

### 2.2 双主题光学色板（Night Nocturne × Day Rouen Cotton Vellum）

| 语义角色 | CSS Token | 夜读模式 (`night` · LCH 冷夜微光) | 昼读模式 (`day` · 鲁昂纯棉宣纸) | 设计依据 |
|---|---|---|---|---|
| **底层虚空 / 纸底** | `--bg` | `#090b10`（冷靛墨底） | `#f6f3ea`（暖棉羊皮纸） | 消除眩光，长读 2 小时不累眼 |
| **凹陷展台 / 画布井** | `--bg-2` | `#0f1219` | `#ede8dc` | 星图、乐谱与代码块的内嵌井面 |
| **一级抬升表面** | `--surface` | `#151923` | `#fbf9f3` | 悬浮命令面板、卡片微抬升 |
| **二级交互高亮面** | `--surface-2` | `#1d2230` | `#e3ddd0` | 键盘焦点与选中态 |
| **主正文墨色** | `--ink` | `#efe9de`（暖象牙白） | `#181715`（松烟浓墨） | APCA 对比度 $> 90$，温润不刺眼 |
| **二级叙事墨色** | `--ink-2` | `#a59e92` | `#57524a` | 导语、摘要、副标题（Paco 二阶低语） |
| **三级档案元数据** | `--ink-3` | `#6b665d` | `#8b857a` | 日期、编号、坐标刻度（三阶退后） |
| **主焦点古铜烫金** | `--ochre` | `#d4b886` | `#876437` | Stripe Press 典籍烫金焦点色 |
| **泛音翡翠信号** | `--signal` | `#72cfa5` | `#1b7f55` | 正在演奏/在读进度/正持续分形信号 |
| **天球钴蓝轨迹** | `--accent-light` | `#9bb2ff` | `#2943cf` | 双曲测地线与高阶泛音轨迹 |
| **结构发丝线** | `--line` | `rgba(239, 233, 222, 0.08)` | `rgba(24, 23, 21, 0.085)` | Linear 月光分割线，界定秩序而不抢戏 |
| **顶边月光微光** | `--specular-top` | `rgba(255, 255, 255, 0.055)` | `rgba(255, 255, 255, 0.72)` | 赋予仪器面板真实物理薄片质感 |

> **原子主题切换铁律（Zero-Lag Atomic Switch）**：`html, body` 严禁声明 `transition: background-color`，保证吸顶半透明顶栏（`backdrop-filter: blur(14px)`）与正文底色在 `0ms` 同步切换，杜绝“顶栏先白、底色慢变”的割裂闪烁。

---

## 3. 字体微排版与瑞士网格规范（Micro-Typography & Grid）

### 3.1 四重字体声部（Four-Voice Font Stack）
1. **中文人文衬线主声部（`--font-serif-cn`）**：`'Noto Serif SC', 'Source Han Serif SC', serif` —— 承担标题、散文正文、书名与博尔赫斯题铭，字重克制在 `400 / 500`，拒绝臃肿 `700+` 粗黑体（Stripe Press 无粗重跳变原则）。
2. **西文古典斜体声部（`--font-display`）**：`'Cormorant Garamond', Georgia, serif` —— 专职拉丁学术铭文（*Ars Poetica*, *Ex Libris*, *Index Nominum*, *Colophon*）与五线谱音名。
3. **精密界面无衬线声部（`--font-sans`）**：`'Inter', system-ui, sans-serif`，全局开启 `font-feature-settings: "cv01", "cv02", "ss01", "ss03"`（Linear 标志性的单层直立字形辨识度）。
4. **科学遥测等宽声部（`--font-mono`）**：`'JetBrains Mono', monospace`，全局强制 `font-variant-numeric: tabular-nums`，确保频率 `Hz`、分形维数 `D_H`、音程比 `p:q` 与编号 `№ 001` 在高频刷新时像素宽度绝对恒定。

### 3.2 空间比例与黄金阅读行宽
- **子页面首屏克制原则**：子页面（`/posts`、`/book`、`/thoughts`、`/atlas`）标题严控在 `clamp(24px, 2.4vw, 32px)`，禁止高大空洞的横幅或廉价贴纸框，确保 `1440×1080` 首屏直达核心作品与可交互分形仪器。
- **实体书封微物感（`.book-object-cover`）**：参考 Stripe Press，为每册真实书封左侧 `0%–12%` 区域叠加双层微光折痕（书槽高光 + 装订凹槽暗线 + `1px` 内描边），使平面图片呈现真实纸质精装书的触觉厚度。
- **零位移刚性契约（Zero-Layout-Shift Contract）**：所有多模态仪器（首页分形星盘、巴别书脊/希尔伯特书库预览条、室内乐谱台）均锁定精确像素高度（如说明栏 `86px`、书脊预览条 `64px`），任何悬停、拨动或切换均满足 `dx = 0, dy = 0, dw = 0, dh = 0`。

---

## 4. 反平庸与反 AI 味自检十诫（10 Commandments of Taste）

1. **绝不画无数学意义的装饰波浪**：每一根曲线必须能指出其解析方程（Poincaré 测地圆、Descartes 相切圆、Weierstrass 级数、Hilbert 曲线、Nightingale $\sqrt{t}$ 等面积扇形）。
2. **绝不用线性模运算伪造自然高度**：禁止 `(i * 17) % 19` 之类的机械锯齿，多尺度轮廓一律采用无公度黄金空隙比 $\gamma = \varphi$ 的 Weierstrass–Mandelbrot 级数叠加真实数据。
3. **绝不用霓虹大半径模糊光球（AI Glow Slop）**：深度感来自 LCH 明度阶梯、1px 月光高光边与 `0.022` 不透明度的纯棉纸张分形噪点层（`.paper-grain`）。
4. **绝不在子页面头部套方框贴廉价角标**：用开放天际线、水平发丝分割线（`1px solid var(--line)`）与优雅衬线比例说话。
5. **绝不让网格最后一行孤悬单张残卡**：双篇长文采用左右交替对开画刊（`.post-spread-row`），关联推荐采用单行等宽阵列。
6. **绝不让交互引发页面上下跳动**：动态状态读数一律置于定高容器并启用 `tabular-nums`。
7. **绝不使用未加色散与包络的裸振荡器**：音频必经 Fletcher 刚性弦泛音列、Weierstrass 幂律谱权重、粉红混响核与软限幅器。
8. **绝不播放与文人书斋违和的流行罐头录音**：全站声学统一为纯律古钢琴与三声部自相似无尽赋格。
9. **绝不忽视阅读过程本身的仪式感**：长文与藏书专著配备顶部实时阅读进度游丝、首字下沉（Drop Cap）与印本尾署（Colophon）。
10. **绝不凭猜测交付**：每一次改动均须通过静态审美门禁脚本、`tsc && vite build` 零错误构建及 `1440×1080` 昼夜双主题实机截图逐像素审视。
