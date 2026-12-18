# SBW-HF 统一分形数理声学与几何理论白皮书
## *Unified Stern–Brocot–Weierstrass–Hilbert Fractal Theory of Graphics & Counterpoint*

> **理论定位**：本文档为 `yujok` 个人数字花园中所有动态数学仪器、室内乐合成器与知识图谱的严格数学推导底稿。全站摒弃一切随机伪装饰（如线性同余锯齿波、随意贝塞尔弯曲或静态循环音列），建立在 **数论分形树（Stern–Brocot / Ford Circles）**、**双曲共形几何（Poincaré Disk / Apollonian Gasket / Hopf Fibration）**、**处处连续不可微函数（Weierstrass–Mandelbrot）**、**空间填充曲线（Hilbert Curve）** 与 **非周期自相似代换赋格（Fibonacci Sturmian × Thue–Morse Canon）** 的统一公理体系之上。

```mermaid
flowchart TB
    subgraph NumberTheory["I. 数论与纯律音高空间 (Pitch & Ratio Topology)"]
        SB["Stern–Brocot 二叉分形树\nSL(2,Z) 矩阵生成与中值算子 (p1+p2)/(q1+q2)"]
        Ford["Ford 相切圆族 C(p/q)\n圆心 (p/q, 1/2q²), 相切充要条件 |p1q2 - p2q1| = 1"]
        Euler["Euler 协和度阶梯 G(p,q)\n素因数复杂度与纯律泛音熵"]
        SB --> Ford --> Euler
    end

    subgraph Geometry["II. 双曲共形与空间填充分形 (Visual Geometry)"]
        Poincare["Poincaré 双曲圆盘测地线\n正交圆弧 ρ = R|tan(Δθ/2)|"]
        Apollonian["Descartes–Apollonian 垫片\n四圆曲率定理 D_H ≈ 1.3057"]
        Hopf["Hopf 纤维丛 S³ → S²\nClifford 环面立体投影 Villarceau 圆"]
        Hilbert["Hilbert 空间填充书库 H_n\nD_H = 2, 1/2-Hölder 局部保序映射 416 册藏书"]
    end

    subgraph Acoustics["III. 分形频谱与自相似复调 (Synthesis & Canon)"]
        WM["Weierstrass–Mandelbrot 函数 W_{D,γ}(x)\n1 < D < 2, 功率谱 S(f) ∝ f^{-(5-2D)}"]
        Fletcher["Fletcher 刚性琴弦色散偏微分方程\nf_k = k·f_0·√(1 + B·k²)"]
        Canon["Sturmian × Thue–Morse 三声部自相似赋格\n1 : 2 : 4 时间伸缩比 · 奇异连续谱非周期对位"]
        WM --> Fletcher --> Canon
    end

    subgraph Econometrics["IV. 阅读时间序列分形计量 (Empirical Analytics)"]
        RS["Hurst 重标极差分析 (R/S)_τ ~ c·τ^H\n301 日阅读节律盒维数 D_T = 2 - H"]
    end

    NumberTheory --> Geometry
    NumberTheory --> Acoustics
    WM --> Geometry
    WM --> Econometrics
```

---

## 1. 数论纯律分形：Stern–Brocot 树、Farey 序列与 Ford 相切圆

### 1.1 中值算子与 $SL_2(\mathbb{Z})$ 矩阵表示
一切纯律音程本质上都是既约正有理数频率比 $p/q \in \mathbb{Q}^+$（$\gcd(p,q)=1$）。取初始边界哨兵分数 $\frac{0}{1}$ 与 $\frac{1}{0}$，定义 **中值算子（Mediant Operator）**：

$$\frac{p_1}{q_1} \oplus \frac{p_2}{q_2} = \frac{p_1 + p_2}{q_1 + q_2}$$

在特殊线性群 $SL_2(\mathbb{Z})$ 中，令左分岔矩阵 $L$ 与右分岔矩阵 $R$ 为：

$$L = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix}, \qquad R = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}, \qquad \det(L) = \det(R) = 1$$

任意有限路径字 $w \in \{L, R\}^*$ 对应矩阵 $M_w = \begin{pmatrix} q_1 & q_2 \\ p_1 & p_2 \end{pmatrix} \in SL_2(\mathbb{N}_0)$，其对应的节点值即为中值 $\mu(w) = \frac{p_1 + p_2}{q_1 + q_2}$。例如博尔赫斯《分岔花园》式的纯律路径：
- 空字 $\varepsilon \mapsto \frac{1}{1}$（纯一度 Unison）
- $R \mapsto \frac{2}{1}$（纯八度 Octave）
- $RL \mapsto \frac{3}{2}$（纯五度 Perfect Fifth）
- $RLL \mapsto \frac{4}{3}$（纯四度 Perfect Fourth）
- $RLLL \mapsto \frac{5}{4}$（5-Limit 纯大三度 Just Major Third）

### 1.2 行列式不变量与既约性证明
**定理 1.1（Stern–Brocot 既约性与单射性）**：对任意字 $w \in \{L, R\}^*$，设 $M_w$ 的相邻边界为 $\frac{p_1}{q_1} < \frac{p_2}{q_2}$，则恒有：

$$p_2 q_1 - p_1 q_2 = 1 \implies \gcd(p_1 + p_2, \, q_1 + q_2) = 1$$

**证明**：
1. 归纳基：$w = \varepsilon$ 时，$M_\varepsilon = I_2$，边界为 $\frac{0}{1}$ 与 $\frac{1}{0}$，满足 $1 \cdot 1 - 0 \cdot 0 = 1$。
2. 归纳步：由于 $\det(M_w L) = \det(M_w)\det(L) = 1$ 且 $\det(M_w R) = \det(M_w)\det(R) = 1$，左子区间 $[\frac{p_1}{q_1}, \frac{p_1+p_2}{q_1+q_2}]$ 满足 $(p_1+p_2)q_1 - p_1(q_1+q_2) = p_2 q_1 - p_1 q_2 = 1$；右子区间同理。
3. 由裴蜀定理（Bézout's Identity），存在整数线性组合等于 $1$，故分子 $p = p_1 + p_2$ 与分母 $q = q_1 + q_2$ 必互素 $\gcd(p,q)=1$。$\blacksquare$

### 1.3 Ford 圆外切定理与 Euler 协和阶梯
在上半复平面 $\mathbb{H} = \{z = x + iy : y > 0\}$ 中，为每个既约有理音程 $p/q$ 赋予一个 **Ford 圆** $\mathcal{C}_{p/q}$：

$$\text{圆心 } O_{p/q} = \left(\frac{p}{q}, \, \frac{1}{2q^2}\right), \qquad \text{半径 } r_{p/q} = \frac{1}{2q^2}$$

**定理 1.2（Ford 相切充要条件）**：两个 Ford 圆 $\mathcal{C}_{p_1/q_1}$ 与 $\mathcal{C}_{p_2/q_2}$ 外切，当且仅当它们是 Farey 序列中的相邻有理数（即 $|p_1 q_2 - p_2 q_1| = 1$）。

**推导**：计算圆心欧氏距离平方 $d^2$ 与半径和平方 $(r_1 + r_2)^2$ 之差：

$$\begin{aligned}
d^2 - (r_1 + r_2)^2 &= \left(\frac{p_1}{q_1} - \frac{p_2}{q_2}\right)^2 + \left(\frac{1}{2q_1^2} - \frac{1}{2q_2^2}\right)^2 - \left(\frac{1}{2q_1^2} + \frac{1}{2q_2^2}\right)^2 \\
&= \frac{(p_1 q_2 - p_2 q_1)^2}{q_1^2 q_2^2} - \frac{1}{q_1^2 q_2^2} = \frac{(p_1 q_2 - p_2 q_1)^2 - 1}{q_1^2 q_2^2}
\end{aligned}$$

由于 $p_1/q_1 \neq p_2/q_2$ 且均为整数，$(p_1 q_2 - p_2 q_1)^2 \ge 1$：
- 当 $|p_1 q_2 - p_2 q_1| > 1$ 时，$d > r_1 + r_2$，两圆严格相离（永不相交）；
- 当且仅当 $|p_1 q_2 - p_2 q_1| = 1$ 时，$d = r_1 + r_2$，两圆精确外切！$\blacksquare$

同时引入 Leonhard Euler（1739，《新音乐理论尝试》*Tentamen novae theoriae musicae*）定义的 **协和阶梯函数（Gradus Suavitatis）**。设正整数 $n = \prod_i p_i^{e_i}$ 为标准素因数分解，既约音程 $p:q$ 的最小公分母周期阶数为 $N = p \cdot q$（Benedetti 高度），则：

$$\mathcal{G}(p, q) = 1 + \sum_{p_i \mid (p \cdot q)} e_i (p_i - 1)$$

例如：$\mathcal{G}(1,1) = 1$，$\mathcal{G}(2,1) = 2$，$\mathcal{G}(3,2) = 4$，$\mathcal{G}(4,3) = 5$，$\mathcal{G}(5,4) = 7$，$\mathcal{G}(9,8) = 8$。几何上 Ford 圆半径 $r_{p/q} = \frac{1}{2q^2}$ 与声学上协和度 $\mathcal{G}(p,q)^{-1}$ 完全同构——越纯净的协和音程在分形垫片中占据越宏大的主圆，高阶微分音则无穷嵌套于相切缝隙之中。

---

## 2. 双曲共形几何与空间填充分形

### 2.1 Poincaré 双曲圆盘正交测地线精确方程
在半径为 $R$、圆心为 $(c_x, c_y)$ 的欧氏圆盘 $\mathbb{D}_R = \{z \in \mathbb{C} : |z - z_0| < R\}$ 上赋予 Poincaré 双曲度量：

$$ds^2 = \frac{4 R^2 |dz|^2}{\left(R^2 - |z - z_0|^2\right)^2}$$

双曲测地线（最短路径）是与理想边界 $\partial\mathbb{D}_R$ **正交（夹角 $\pi/2$）** 的欧氏圆弧或直径。给定圆周上两个理想端点 $P_1 = z_0 + R e^{i\theta_1}$、$P_2 = z_0 + R e^{i\theta_2}$，令有向角差 $\Delta\theta = \theta_2 - \theta_1 \in (-\pi, \pi]$：

1. 若 $|\Delta\theta| \to \pi$，测地线退化为过圆心 $z_0$ 的欧氏直径 $\overline{P_1 P_2}$。
2. 若 $|\Delta\theta| < \pi$，设正交圆圆心为 $C = z_0 + d \cdot e^{i \frac{\theta_1 + \theta_2}{2}}$，半径为 $\rho$。因该圆在 $P_1$ 处与圆盘半径 $z_0 P_1$ 垂直，$\triangle z_0 P_1 C$ 在 $P_1$ 处成直角：

$$d = \frac{R}{\cos(\Delta\theta / 2)}, \qquad \rho = R \left|\tan\left(\frac{\Delta\theta}{2}\right)\right|, \qquad d^2 = R^2 + \rho^2$$

本站在首页 **阿莱夫圆盘（1:1）** 与 **`/atlas` 庞加莱知识星图** 中直接采用上述闭式解析解绘制 `SVG <path A rx ry ...>` 与 `Canvas arc`，保证每一条连接线在数学上严格正交于地平圆周 $\partial\mathbb{D}_R$。

### 2.2 Descartes 四圆定理与 Apollonian 分形垫片（$D_H \approx 1.3057$）
设平面上四个两两相切的圆具有带号曲率 $k_i = \pm 1/r_i$（外包圆取负号 $k_1 < 0$，内切圆取正号 $k_i > 0$）及复圆心 $z_i = x_i + i y_i$。由 **René Descartes（1643）** 与 **Frederick Soddy / Jeffrey Lagarias** 的复数推广定理：

$$\left(\sum_{i=1}^4 k_i\right)^2 = 2 \sum_{i=1}^4 k_i^2, \qquad \left(\sum_{i=1}^4 k_i z_i\right)^2 = 2 \sum_{i=1}^4 (k_i z_i)^2$$

已知相切三元组 $(k_1, z_1), (k_2, z_2), (k_3, z_3)$，第四个内嵌相切圆的曲率与圆心由二次根式递归生成：

$$k_4 = k_1 + k_2 + k_3 + 2\sqrt{k_1 k_2 + k_2 k_3 + k_3 k_1}$$

$$z_4 = \frac{z_1 k_1 + z_2 k_2 + z_3 k_3 \pm 2\sqrt{k_1 k_2 z_1 z_2 + k_2 k_3 z_2 z_3 + k_3 k_1 z_3 z_1}}{k_4}$$

其中复平方根的正负分支由验证 $|z_4 - z_i| = |1/k_4 \pm 1/k_i|$ 唯一确定。对于已知第四切圆 $(k_{\text{old}}, z_{\text{old}})$ 的后续深层间隙，利用二次方程 **韦达定理（Vieta's Linear Reflection）** 可彻底消除复平方根分支歧义：

$$k_{\text{new}} = 2(k_a + k_b + k_c) - k_{\text{old}}, \qquad z_{\text{new}} = \frac{2(k_a z_a + k_b z_b + k_c z_c) - k_{\text{old}} z_{\text{old}}}{k_{\text{new}}}$$

进而引入 Felix Klein / Mumford–Series–Wright **《因陀罗之珠》（*Indra's Pearls*, Kleinian Schottky Inversion）**：将每个主 Soddy 圆 $M = (z_M, r_M)$ 视作反演圆镜，对外部任意圆 $C = (z_C, r_C)$ 施加精确 **莫比乌斯圆反演映射**：

$$s = \frac{r_M^2}{|z_C - z_M|^2 - r_C^2}, \qquad r^* = |s| r_C, \qquad z^* = z_M + s(z_C - z_M)$$

多级反演将外部整个分形垫片无穷嵌套进每一颗主珠内部（单帧生成 $> 1,100$ 个相切与反演圆，消除一切空洞），其极限集豪斯多夫分形维数满足 McMullen 测定值：

$$D_H(\mathcal{A}) \approx 1.305688$$

### 2.2B 辛流形无散哈密顿流场与对数焦散曝光（Hamiltonian Flow & Caustic Exposure）
全站底层观测星野（`MacrocosmicFieldCanvas`）由二维 **Weierstrass 哈密顿流函数** $\Psi(x, y, t)$ 严格生成：

$$\Psi(x, y, t) = \sum_{n=0}^{3} \varphi^{-(2 - D)n} \sin(k_n x + \alpha_n(t)) \cos(k_n y + \beta_n(t)), \qquad \mathbf{v} = \left(\frac{\partial \Psi}{\partial y}, \, -\frac{\partial \Psi}{\partial x}\right)$$

由混合偏导对称性恒有散度 $\nabla \cdot \mathbf{v} = \frac{\partial^2 \Psi}{\partial x \partial y} - \frac{\partial^2 \Psi}{\partial y \partial x} \equiv 0$（满足刘维尔相空间体积守恒定理）。对于 `3:2` 奇异吸引子焦散流形，采集 $20,000$ 次相空间迭代轨道构建二维直方图密度场 $H(x,y)$，并施加对数高动态范围（HDR）色调映射：

$$I(x, y) = \frac{\ln\left(1 + \kappa \cdot H(x,y)\right)}{\ln\left(1 + \kappa \cdot H_{\max}\right)}$$

### 2.2C 八境连续流变生成艺术画室（Atelier Infinitum · Multi-Dimensional Morphic Space）
为突破固定几何图案的静态局限，首页交互艺术画室构建了 **8 类连续参数族 × 6 阶二面体对称群 $D_n$ × 4 组矿物色盘 × 确定性无穷种子（Mulberry32）× 复平面二维指尖抚琴 $z = u + iv$** 的高维生成空间：

1. **Clifford 吸引子《回声》**
   $$x_{t+1}=\sin(a y_t)+c\cos(a x_t),\qquad y_{t+1}=\sin(b x_t)+d\cos(b y_t).$$
   画室以指针、时间和音频改变参数，首页固定种子首图使用下文六组轨道的密度投影。
2. **六出霜花枝晶 IFS（Snowflake Dendritic IFS）**：结合二面体群 $D_6$ 与 Weierstrass 无公度驻波节点控制主干三级侧枝长度，令每一枚种子生长出独一无二的冰晶结构。
3. **复平面逆迭代朱利亚星云（Inverse-Iteration Julia Orbit-Trap）**：
   $$z_{n} \in f_c^{-1}(z_{n+1}) = \left\{ \sqrt[k]{z_{n+1} - c(u + iv)} \cdot e^{i \frac{2\pi m}{k}} \right\}_{m=0}^{k-1}$$
   实时随复参数 $c(u,v)$ 在连通海马谷与完全不连通 Fatou 尘埃之间发生连续相变。
4. **Scott Draves 二面体非线性分形焰（Dihedral Fractal Flame）**：复合非线性算子 $V_{\text{swirl}}(x,y) = (x\sin r^2 - y\cos r^2, x\cos r^2 + y\sin r^2)$、球面反演 $V_{\text{spherical}}(x,y) = \frac{1}{r^2}(x,y)$ 与二面体群 $D_n$ 共轭对称。
5. **圆盘共形自同构流动宝珠（Conformal Disk Automorphism $\operatorname{Aut}(\mathbb{D})$）**：对圆盘内任意圆 $|z - z_0| = r_0$ 施加精确莫比乌斯变换 $M_w(z) = e^{i\phi}\frac{z - w}{1 - \bar{w}z}$（$|w| < 1$），记 $A = 1 - z_0\bar{w}, \; B = w - z_0, \; \Delta = |A|^2 - r_0^2 |w|^2$，闭式像圆为：
   $$\zeta_0 = -\frac{\bar{A} B - r_0^2 w}{\Delta}, \qquad \rho_0 = \frac{r_0 (1 - |w|^2)}{\Delta}$$
6. **黎曼临界线 Dirichlet Eta 书法螺线**：
   $$\eta_{60}(1/2+it)=\sum_{n=1}^{60}(-1)^{n-1}n^{-1/2}e^{-it\ln n}.$$
   画室取 441 个等距参数，将最大模归一化到画幅半径。亮点由有限和接近原点的程度决定，不能用来认定真实零点。
7. **环面丝弦**使用 $r=0.38+0.16\cos(qt+\varphi)$，取 $(r\cos pt,r\sin pt,0.24\sin(qt+\varphi))$，旋转后作透视投影。
8. **水墨流场**使用上文哈密顿速度场，在半径 0.94 的圆盘内积分，越界粒子按面积均匀重新采样。

### 2.3 Hopf 纤维丛 $S^3 \xrightarrow{S^1} S^2$ 与帕斯卡尔天球（4:3）
博尔赫斯在《帕斯卡尔的球体》中写道：“自然是一个无穷球体，其中心无处不在，圆周无所不在。” 四维单位超球面 $S^3 = \{(x_1, x_2, x_3, x_4) \in \mathbb{R}^4 : \sum x_i^2 = 1\}$ 按 Clifford 环面坐标参数化为：

$$\Phi(\eta, \xi_1, \xi_2) = \left(\cos\eta\cos\xi_1, \; \cos\eta\sin\xi_1, \; \sin\eta\cos\xi_2, \; \sin\eta\sin\xi_2\right), \quad \eta \in \left(0, \frac{\pi}{2}\right)$$

当 $\xi_1(s) = \theta_0 + s$、$\xi_2(s) = \phi_0 + s$（$s \in [0, 2\pi)$）同步旋转时，每条纤维都是 $S^3$ 上的大圆，且任意两条不同纤维在三维球极投影（Stereographic Projection）

$$\Pi(x_1, x_2, x_3, x_4) = \frac{1}{1 - x_4}(x_1, x_2, x_3) \in \mathbb{R}^3$$

下映射为两两相扣（Linking Number $= 1$）的精确欧氏圆族（**Villarceau Circles**）。

### 2.4 Hilbert 空间填充曲线与巴别 416 册藏书保序映射
设 $H_n : \{0, 1, \dots, 4^n - 1\} \to \{0, 1, \dots, 2^n - 1\}^2$ 为第 $n$ 阶离散 **David Hilbert（1891）空间填充曲线**。令归一化极限 $H : [0, 1] \to [0, 1]^2$，其满足：
1. **满射与满维性**：豪斯多夫维数 $D_H = \frac{\ln 4}{\ln 2} = 2$，一维折线完全填满二维书库平面；
2. **$1/2$-Hölder 连续保序性**：对任意两个一维书目索引 $t_1, t_2 \in [0, 1]$，二维空间欧氏距离恒受控：

$$\left\| H(t_1) - H(t_2) \right\|_2 \le 2 \sqrt{|t_1 - t_2|}$$

在 `/book` 的 **希尔伯特空间填充书库** 视图中，我们将全馆 `416` 册真实藏书按一级学科聚类排序后嵌于 $n=5$ 阶（$32 \times 16 = 512$ 格点裁剪域）Hilbert 流形之上：同一学科（如文学 `114` 册、哲学宗教 `81` 册、心理 `43` 册）由于一维索引相邻，自动在二维平面折叠为紧密咬合的分形邻域，彻底消除了传统一维条形图或机械网格的局部断裂。

---

## 3. 处处连续不可微声学合成与自相似代换复调

### 3.1 Weierstrass–Mandelbrot 分形函数 $W_{D,\gamma}(x)$
传统程序化图形（如 `(i * 17) % 19`）会产生廉价的周期锯齿伪影；传统正弦加性合成则缺乏自然木质乐器的跨尺度微观粗糙度。我们引入 **Weierstrass–Mandelbrot 分形函数**：

$$W_{D, \gamma}(x) = \frac{\sum_{n=0}^{M} \gamma^{-(2 - D)n} \cos\left(2\pi \gamma^n x + \phi_n\right)}{\sum_{n=0}^{M} \gamma^{-(2 - D)n}}, \qquad 1 < D < 2, \; \gamma > 1$$

其中：
- $D \in (1, 2)$ 为精确 **盒维数 / 豪斯多夫分形维数**（本站默认取黄金调和维数 $D = 1.38$，并在室内乐台中开放 $D \in \{1.22, 1.38, 1.58\}$ 三档实时切换）；
- $\gamma = \varphi = \frac{1 + \sqrt{5}}{2} \approx 1.618034$ 为黄金空隙比（Lacunarity），由于 $\gamma^n$ 彼此无公度（irrational ratio），彻底消除人工周期拍频与锯齿重复！
- **功率谱幂律推导**：在第 $n$ 尺度上频率 $f_n = \gamma^n$，能量 $E_n \propto \left(\gamma^{-(2-D)n}\right)^2 = \gamma^{-(4-2D)n}$。在单位对数频宽 $\Delta f_n \propto \gamma^n$ 上求功率谱密度（PSD）：

$$S_W(f_n) \sim \frac{E_n}{\Delta f_n} \propto \gamma^{-(5 - 2D)n} = f_n^{-(5 - 2D)} = f_n^{-\beta}, \qquad \beta = 5 - 2D$$

当 $D = 1.50$ 时 $\beta = 2$（布朗噪声谱 $1/f^2$）；当 $D \to 2$ 时 $\beta \to 1$（理想粉红噪声 $1/f$，自然界最悦耳的声学谱分布！）。

### 3.2 Fletcher 刚性钢琴弦偏微分方程与泛音色散
真实古钢琴与毡槌立式钢琴并非理想柔性弦，弦材的杨氏模量 $E$ 与截面惯性矩 $I$ 引入四阶弯曲刚度项（**Harvey Fletcher, 1964**）：

$$\rho A \frac{\partial^2 y}{\partial t^2} = T \frac{\partial^2 y}{\partial x^2} - E I \frac{\partial^4 y}{\partial x^4}$$

代入简支边界模态 $y_k(x, t) = \sin\left(\frac{k \pi x}{L}\right) e^{i \omega_k t}$ 求解特征方程，得到第 $k$ 泛音的 **非谐色散频率公式**：

$$f_k = k f_0 \sqrt{1 + B k^2}, \qquad B = \frac{\pi^2 E I}{T L^2} \approx 1.8 \times 10^{-4}$$

同时第 $k$ 泛音振幅由分形谱幂律加权：

$$a_k(D) = k^{-\frac{5 - 2D}{2}} \cdot e^{-\alpha_{\text{felt}} (k - 1)}$$

由此在零外部采样的纯 Web Audio API 中，直接从偏微分方程与分形幂律合成出温润、通透且富有木质泛音光晕的博物馆级毡槌音色，并辅以 $1/f$ 粉红谱早反射混响核（取代白噪声刺耳嘶声）。

### 3.3 Sturmian × Thue–Morse 三声部自相似无尽赋格（Aperiodic Mensuration Canon）
为使室内乐摆脱死板的 `16` 步模循环，我们用两条经典的数论自相似形态发生序列（Morphic Sequences）驱动三声部比例卡农（Mensuration Canon）：

1. **Fibonacci Sturmian 切割序列**（重写规则 $\sigma_F: 0 \mapsto 01, \; 1 \mapsto 0$）：
   其第 $n$ 项具有 $O(1)$ 闭式 Beatty 公式：
   $$F(n) = \left\lfloor (n + 2)\varphi^{-1} \right\rfloor - \left\lfloor (n + 1)\varphi^{-1} \right\rfloor \in \{0, 1\}$$
   **数学性质**：子串复杂度函数精确为 $p(n) = n + 1$（Coven–Hedlund 定理下严格非周期序列的最小可能复杂度！既有高度秩序，又永不重复循环）。

2. **Prouhet–Thue–Morse 无立方自相似序列**（重写规则 $\sigma_{TM}: 0 \mapsto 01, \; 1 \mapsto 10$）：
   其第 $n$ 项等于二进制展开中 `1` 的个数模 $2$：
   $$TM(n) = \operatorname{popcount}(n) \bmod 2, \qquad TM(2n) = TM(n), \; TM(2n+1) = 1 - TM(n)$$
   **数学性质**：无任何连续三次重复块 $uuu$（Cube-free），且其自相关傅里叶谱是纯 **奇异连续测度（Riesz Product）** $d\mu(\omega) = \prod_{k=0}^\infty (1 - \cos(2^k \omega)) d\omega$——既无周期晶格尖峰，又非无序白噪声。

3. **三声部时间伸缩对位（$1 : 2 : 4$ Prolation Lock）**：
   - **高声部（Melodic Sturmian Voice，时标 $\tau$）**：由 $F(n)$ 控制音阶级的黄金步进与回旋；
   - **中声部（Tintinnabuli Triad Voice，时标 $2\tau$）**：参考 Arvo Pärt 钟鸣作曲法，由 $TM(\lfloor n/2 \rfloor)$ 将旋律实时投影至主三和弦纯律节点 $(1:1, \, 5:4 \text{ 或 } 6:5, \, 3:2)$，保证任意时刻纵向和声皆为无拍频纯律协和音程；
   - **低声部（Stern–Brocot Cantus Firmus，时标 $4\tau$）**：在慢四倍的宏尺度上沿 Stern–Brocot 低阶分岔节点 $(1:1 \to 3:2 \to 4:3 \to 5:4)$ 铺陈持续低音。

---

## 4. 阅读时间序列分形计量：Hurst 指数 $H$ 与盒维数 $D_T$

针对 `/book` 中真实的 `301` 日微信读书时长序列 $\{X_t\}_{t=1}^N$，我们采用 **Harold Edwin Hurst（1951）/ Benoit Mandelbrot** 的 **重标极差分析（Rescaled Range Analysis, $R/S$）** 实算阅读习惯的长期分形记忆性：

对子窗口长度 $\tau \in \{14, 28, 56, 112, \dots\}$，将该窗口均值记为 $\bar{X}_\tau = \frac{1}{\tau}\sum_{t=1}^\tau X_t$，累积离差与极差定义为：

$$Y_{k, \tau} = \sum_{t=1}^k \left(X_t - \bar{X}_\tau\right), \qquad R(\tau) = \max_{1 \le k \le \tau} Y_{k,\tau} - \min_{1 \le k \le \tau} Y_{k,\tau}$$

$$S(\tau) = \sqrt{\frac{1}{\tau} \sum_{t=1}^\tau \left(X_t - \bar{X}_\tau\right)^2}, \qquad \mathbb{E}\left[\frac{R(\tau)}{S(\tau)}\right] \sim c \cdot \tau^H$$

对多尺度样本点 $\left(\ln \tau, \, \ln \overline{(R/S)}_\tau\right)$ 执行最小二乘线性回归，斜率即为 **Hurst 指数 $\hat{H} \in (0, 1)$**，对应的自仿射时间序列分形盒维数为：

$$D_T = 2 - \hat{H}$$

- $\hat{H} > 0.55$（$D_T < 1.45$）：**正持续性分形长程记忆（Persistent Fractional Brownian Motion）**——一旦进入深度阅读周期，高专注状态会在数周尺度上自我强化；
- $\hat{H} \approx 0.50$（$D_T \approx 1.50$）：独立随机游走（布朗无记忆态）；
- $\hat{H} < 0.45$（$D_T > 1.55$）：反持续高频交替态（均值回归）。

---

## 5. 代码映射索引（Code-to-Theorem Traceability）

| 数学定理 / 模型 | 核心实现文件 | 交互表面 |
|---|---|---|
| Stern–Brocot 树 · Euler $\mathcal{G}(p,q)$ · Poincaré 测地线 · Apollonian 四圆定理 · Hopf 纤维 · Hilbert 映射 · Weierstrass $W_{D,\gamma}$ · Hurst $R/S$ | [`src/features/math/fractalHarmonics.ts`](../src/features/math/fractalHarmonics.ts) | 全站数理内核（纯函数零依赖） |
| 八种生成图形与交互画室 | [`src/components/viz/AstrolabeFolioSeal.tsx`](../src/components/viz/AstrolabeFolioSeal.tsx) | `/` 首页分形画室 |
| Fletcher 刚性弦 + Weierstrass 分形泛音 + Sturmian/Thue–Morse 三声部自相似赋格 | [`src/features/audio/chamberEngine.ts`](../src/features/audio/chamberEngine.ts) · [`src/components/layout/MusicPlayer.tsx`](../src/components/layout/MusicPlayer.tsx) | 全局室内乐控制台 & 8 键古钢琴 |
| Weierstrass 分形书脊天际线 + Order-5 Hilbert 空间填充 416 册书库 | [`src/components/viz/BabelSpineOrgan.tsx`](../src/components/viz/BabelSpineOrgan.tsx) | `/book` 巴别分形书库双模态展台 |
| Nightingale 等面积玫瑰罗盘 + 301 日 Hurst $H$ / $D_T$ 分形节律计量 | [`src/components/viz/ReadingObservatoryViz.tsx`](../src/components/viz/ReadingObservatoryViz.tsx) | `/book` 星盘与分形韵律观测台 |
| Poincaré 双曲圆盘正交测地线图谱 × 力导星盘 | [`src/components/viz/BlogConstellationGraph.tsx`](../src/components/viz/BlogConstellationGraph.tsx) | `/atlas` 双曲知识星图 |

## 首页雪山与近作音列 · 2026-12-15

下列映射是本站的创作选择。音程、弦的分音和画面中的空间频率各有含义，光场没有测量声压。

- 对 $k=0,\ldots,5$，令 $w_k\propto(k+1)^{-(5-2D)/2}\exp(-0.26k)$，归一化至总和为一。同一组权重分配琴弦的分音振幅和夜空六层星尘的样本数。令 $u$ 为归一化横坐标，$U_1,U_2$ 为种子 0x4a9e2b 产生的均匀随机数。星尘落在 $v=0.92-1.06u+0.085W_6(1.25u;4)+(U_1-U_2)(0.44-0.055k)$。日轮和月牙是构图选择，月牙是圆心相距 $0.32r$ 的两个等半径圆之差。它们不代表实时星历。
- 山脊见 [horizon.ts](../src/components/viz/horizon.ts)。$W_n$ 为前文的归一化 Weierstrass–Mandelbrot 和，取 $n$ 项、频率比为黄金比。令 $a$ 为画幅宽高比，$S=0.79+0.21H((a-1.25)/0.98)$，$H$ 为先截到 $[0,1]$ 再计算 $3x^2-2x^3$ 的平滑函数。第 $k$ 层的纵坐标为

$$
v_k=\max(0.24,\ 0.783+0.041k-S[M_k(u)+(0.049+0.18M_k(u))W_{13}(u\min(a,2.68)(0.93+0.13k);s_k)]).
$$

远至近五个相位种子为 $(1,13,20,8,32)$。$M_k$ 由三角形峰函数 $\max(0,1-|u-c|/b)$ 组合而成，近景另用两侧谷壁的幂函数。主峰中心在 $u=0.737$。山峰是构图设定，细节由音色维数 $D$ 决定。两种尺度的有限差分给出坡向，积雪明暗同时取决于坡向、高度、离山脊的距离。谷雾由平滑双线性插值的种子噪声在三种尺度叠加而成，雾层位于前三层与后两层之间。

- 音程表为 $1,9/8,5/4,4/3,3/2,5/3,15/8,2$。横向触点选择最近的 $P=\log_2(p/q)$，标称基频为 $261.63\,\mathrm{Hz}$，随调律缩放。山脊光的中心为 $c=0.04+0.92P$，沿各列最上方的山脊 $\min_k v_k$ 取亮度权重

$$
B(u)=\left[0.35+0.325(\sin^2(p\pi u)+\sin^2(q\pi u))\right]e^{-36(u-c)^2}.
$$

夜间还点亮位置 $(c,0.38-0.19P+0.07\sin(2\pi\varphi P))$。标题悬停或键盘聚焦只预览光，主动试奏的光持续 1630 ms。声学与绘制共享音程，亮度是视觉映射。

- 令 $d$ 为发表日与 1970-01-01 相隔的 UTC 整日数的绝对值。按代码中的 Fibonacci Sturmian 位 $F$ 和 Thue–Morse 位 $T$，从零起算的音级为 $4F(d)+2F(d+2)+T(d)$。同一天发表的文章同音，后续增删文章不会改变旧文音高。每隔 620 ms 奏一个音。

### 存档 · 旧版《回声》的时间演化（不在首页运行）

实现见 [liveOrbit.ts](../src/components/viz/liveOrbit.ts)。把六族轨道的固定样本作四次有限推前，保留前一步的横坐标作为深度。这样一个点在相邻时刻有可追踪的位置。每帧是原始测度的变形，并不假设它已经收敛为新参数下的不变测度。

记活动时间为 $T$，单位为秒。指针坐标 $X,Y$ 归一化到 $[-1,1]$，离开画布时目标回到零。滚动量 $R$ 的目标为 $\min(1,\mathrm{scrollY}/h)$，$h$ 是主图的 CSS 高度。三者每帧都向目标移动差值的 $1-\exp(-\Delta T/0.23)$。单步时间最多取 64 ms，恢复播放时不追赶后台时间。令 $\varphi$ 为黄金比，$t=0.39T+1.6R$。以最近一次发音后的秒数 $\tau$ 计算 $V=e^{-\tau/0.51}\sin(2\pi(p/q)\tau)$。这里将音程比映射到可见的振动速率，实际琴音频率仍由合成器计算。

$$
\begin{aligned}
A&=-0.074\sin t+0.10X,& B&=0.082\sin(t/\varphi)-0.10Y,\\
C&=0.102\sin(\varphi t)-0.10X+0.06V,& D'&=0.104\sin(t/\varphi+0.35\sin t)+0.11Y-0.075V.
\end{aligned}
$$

第 $k$ 族第 $j$ 步使用参数 $(a,b,c,d)=(-1.4+0.012k,1.6-0.009k,1,0.7)+(j^2/16)(A,B,C,D')$，其中 $j=1,2,3,4$。同步更新 $x_j=\sin(a y_{j-1})+c\cos(a x_{j-1})$ 和 $y_j=\sin(b x_{j-1})+d\cos(b y_{j-1})$。

投影的两个控制量为 $L=0.65\sin(0.74t)+0.56X-R$ 和 $\theta=0.84\sin(0.82t)\sin(0.61t)+0.46X+0.72R+0.15V$。令 $z=(x_4-0.33)\cos\theta+0.82(x_3-0.33)\sin\theta$，则

$$
(u,v)=(0.52+0.221z+(0.046+0.047L)y_4,\ 0.49+0.222y_4-(0.063+0.057L)z).
$$

坐标超过中心左右 0.36 的部分以 $0.106\tanh(e/0.106)$ 替换超出距离 $e$，再叠加固定散射。每个样本携带暖色权重 $(1+\sin(1.42x_3-1.68y_3+1.7k))/2$。像素分别累积密度与加权密度，二者之比决定色温。软件绘制与 GPU 共享迭代式，取样数和像素核宽度不同。
