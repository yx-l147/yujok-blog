import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { octave } from '../../features/audio/octave';
import { Overture, type FieldPointer } from './Overture';
import { historyChoice } from '../layout/motion';
import { chamberEngine } from '../../features/audio/chamberEngine';
import {
  createSeededRng,
  eulerGradusSuavitatis,
  generateKleinianIndraPearls,
  hamiltonianFlowVelocity,
  mobiusTransformDiskCircle,
  sampleRiemannEtaSpiral,
  sternBrocotPath,
  weierstrassMandelbrot,
} from '../../features/math/fractalHarmonics';

export type ArtArchetypeId =
  | 'silkVeil'
  | 'snowCrystal'
  | 'juliaNebula'
  | 'fractalFlame'
  | 'mobiusPearls'
  | 'torusRibbon'
  | 'cymaticInk'
  | 'riemannLoom';

interface ArtArchetypeMeta {
  id: ArtArchetypeId;
  shortZh: string;
  titleZh: string;
  p: number;
  q: number;
  defaultSym: number;
  formula: string;
  poetics: string;
}

// Default to Luminous Silk Veil (ethereal painterly caustics + drifting frost starlight)
const ART_ARCHETYPES: ArtArchetypeMeta[] = [
  {
    id: 'silkVeil',
    shortZh: '回声',
    titleZh: 'Clifford 吸引子',
    p: 3,
    q: 2,
    defaultSym: 1,
    formula: 'x′ = sin(ay) + c·cos(ax), y′ = sin(bx) + d·cos(by)',
    poetics: '移动指针，改变轨道折叠的方向。亮处是轨道反复经过的地方。',
  },
  {
    id: 'snowCrystal',
    shortZh: '递归枝晶',
    titleZh: '枝晶生长',
    p: 5,
    q: 4,
    defaultSym: 6,
    formula: 'W₁.₃₈,φ(3.1r + 0.02t) · 5 项',
    poetics: '沿主枝逐层分叉，左右移动改变分叉角度，上下移动改变枝长。',
  },
  {
    id: 'mobiusPearls',
    shortZh: '因陀罗珠',
    titleZh: '莫比乌斯变换',
    p: 4,
    q: 3,
    defaultSym: 1,
    formula: 'M_w(z) = e^{iφ}(z − w)/(1 − w̄z)',
    poetics: '拖动圆盘里的点。圆的大小会变，相切的圆依然相切。',
  },
  {
    id: 'cymaticInk',
    shortZh: '水墨流场',
    titleZh: '哈密顿流场',
    p: 15,
    q: 8,
    defaultSym: 1,
    formula: 'v = (∂Ψ/∂y, −∂Ψ/∂x)',
    poetics: '沿着流线，看墨迹在相邻的涡流之间分开。',
  },
  {
    id: 'juliaNebula',
    shortZh: '朱利亚云',
    titleZh: '朱利亚集',
    p: 9,
    q: 8,
    defaultSym: 2,
    formula: 'z⁽ᵏ⁾ = w − c',
    poetics: '移动指针改变复参数，沿随机选取的逆分支逐步回溯。',
  },
  {
    id: 'torusRibbon',
    shortZh: '环面丝弦',
    titleZh: '环面曲线',
    p: 5,
    q: 3,
    defaultSym: 1,
    formula: 'r = 0.38 + 0.16 cos(qt + φ), θ = pt',
    poetics: '横向转动，纵向倾斜。每一缕线在环面上绕行。',
  },
  {
    id: 'fractalFlame',
    shortZh: '曼陀罗焰',
    titleZh: '分形焰',
    p: 8,
    q: 5,
    defaultSym: 5,
    formula: 'V₁ · swirl     V₂ · spherical     V₃ · sine',
    poetics: '旋转、反演与正弦变换按种子选取，轨迹沿中心重复展开。',
  },
  {
    id: 'riemannLoom',
    shortZh: '黎曼螺线',
    titleZh: '狄利克雷 η 函数',
    p: 1,
    q: 1,
    defaultSym: 2,
    formula: 'η₆₀(½ + it) = Σ (−1)ⁿ⁻¹ exp(−it ln n) / √n',
    poetics: '沿临界线取样。横向移动改变起点，纵向移动改变区间的长度。',
  },
];

interface PigmentPalette {
  id: string;
  label: string;
  nightColors: [string, string, string, string];
  dayColors: [string, string, string, string];
}

// Monet Water-Lilies Nocturne & Japanese Mineral Ink Palettes
const MASTER_PALETTES: PigmentPalette[] = [
  {
    id: 'giverny',
    label: '青金',
    nightColors: ['228, 198, 148', '132, 182, 246', '136, 218, 198', '186, 166, 238'],
    dayColors: ['34, 62, 108', '128, 84, 48', '32, 96, 86', '86, 68, 124'],
  },
  {
    id: 'rukiln',
    label: '汝窑霜月',
    nightColors: ['156, 220, 212', '232, 238, 246', '224, 194, 146', '122, 178, 236'],
    dayColors: ['28, 72, 98', '34, 96, 88', '124, 82, 46', '64, 78, 114'],
  },
  {
    id: 'dunhuang',
    label: '敦煌石青',
    nightColors: ['238, 192, 124', '104, 172, 244', '112, 212, 172', '228, 138, 114'],
    dayColors: ['26, 74, 132', '134, 78, 34', '28, 102, 74', '142, 60, 44'],
  },
  {
    id: 'amber',
    label: '铜版星图',
    nightColors: ['238, 204, 148', '218, 152, 112', '240, 232, 218', '148, 196, 178'],
    dayColors: ['116, 70, 34', '38, 54, 70', '136, 62, 38', '38, 90, 74'],
  },
];

const SYMMETRY_OPTIONS = [1, 2, 3, 5, 6, 8] as const;

const PEARL_UNIT_R = 220;

interface InkParticle {
  x: number;
  y: number;
  px: number;
  py: number;
  hue: number;
  speed: number;
}

interface RippleWave {
  born: number;
  ratio: number;
  x?: number;
  y?: number;
}

/**
 * Full-Bleed Painterly & Atmospheric Generative Canvas
 */
function GenerativeSilkCanvas({
  width,
  height,
  archetype,
  symmetry,
  palette,
  seed,
  canvasRefExternal,
  preview = false,
  sharedPointer,
  paused = false,
  frozen = false,
  rippleRef,
}: {
  width: number;
  height: number;
  archetype: ArtArchetypeMeta;
  symmetry: number;
  palette: PigmentPalette;
  seed: number;
  rippleRef?: React.MutableRefObject<RippleWave[]>;
  preview?: boolean;
  sharedPointer?: React.RefObject<FieldPointer>;
  paused?: boolean;
  frozen?: boolean;
  canvasRefExternal?: React.MutableRefObject<HTMLCanvasElement | null>;
}) {
  const freeze = useRef(frozen);
  const resume = useRef<(() => void) | null>(null);
  useEffect(() => {
    freeze.current = frozen;
    if (!frozen) resume.current?.();
  }, [frozen]);
  const localCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawW = width, drawH = height;

  const ownPointer = useRef<FieldPointer>({
    x: 0.16,
    y: -0.14,
    active: false,
  });
  const pointerRef = sharedPointer ?? ownPointer;
  const smoothUV = useRef<{ u: number; v: number }>({ u: 0.16, v: -0.14 });
  const basePearls = useMemo(() => generateKleinianIndraPearls(PEARL_UNIT_R, 0.46, 0), []);

  const seedParams = useMemo(() => {
    const rng = createSeededRng(seed);
    // Curated positive-Lyapunov Clifford Silk Attractors (index 0: ethereal Monet-mist veil)
    const curatedClifford: [number, number, number, number][] = [
      [-1.4, 1.6, 1.0, 0.7],
      [1.7, 1.7, 0.6, 1.2],
      [-1.7, 1.8, -0.9, -0.4],
      [-1.8, -2.0, -0.5, -0.9],
      [1.5, -1.8, 1.6, 0.9],
    ];
    const pick = curatedClifford[seed === 0x4a9e2b ? 0 : seed % curatedClifford.length];
    const bestA = pick[0];
    const bestB = pick[1];
    const bestC = pick[2];
    const bestD = pick[3];

    return {
      a: bestA,
      b: bestB,
      c: bestC,
      d: bestD,
      juliaK: rng() > 0.68 ? 3 : 2,
      knotP: [2, 3, 3, 4, 5][Math.floor(rng() * 5)],
      knotQ: [3, 5, 7, 7, 8][Math.floor(rng() * 5)],
      branchAngle: 0.54 + rng() * 0.24,
      frostDensity: 0.7 + rng() * 0.25,
      phaseSeed: rng() * Math.PI * 2,
    };
  }, [seed]);

  useEffect(() => {
    const canvas = localCanvasRef.current;
    if (!canvas || paused) return;
    if (canvasRefExternal) canvasRefExternal.current = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = drawW * dpr;
    canvas.height = drawH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const accCanvas = document.createElement('canvas');
    accCanvas.width = drawW * dpr;
    accCanvas.height = drawH * dpr;
    const acc = accCanvas.getContext('2d');
    if (!acc) return;
    acc.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lastTheme = document.documentElement.dataset.theme || 'night';

    const cx = drawW / 2, cy = drawH / 2;
    const scaleR = Math.min(drawW * .42, drawH * .44);

    const paintAtmosphere = (target: CanvasRenderingContext2D, theme: string) => {
      target.globalCompositeOperation = 'source-over';
      if (preview) { target.clearRect(0, 0, drawW, drawH); return; }
      if (theme === 'day') {
        target.fillStyle = '#f5f3ec';
        target.fillRect(0, 0, drawW, drawH);
        const mist = target.createRadialGradient(cx, cy, 10, cx, cy, scaleR * 1.9);
        mist.addColorStop(0, 'rgba(218, 224, 232, 0.36)');
        mist.addColorStop(0.55, 'rgba(236, 232, 220, 0.16)');
        mist.addColorStop(1, 'rgba(245, 243, 236, 0)');
        target.fillStyle = mist;
        target.fillRect(0, 0, drawW, drawH);
      } else {
        target.fillStyle = '#060911';
        target.fillRect(0, 0, drawW, drawH);
        // Monet Nocturne twilight water-reflection luminosity
        const mist = target.createRadialGradient(cx, cy, 12, cx, cy, scaleR * 1.95);
        mist.addColorStop(0, 'rgba(26, 46, 74, 0.48)');
        mist.addColorStop(0.45, 'rgba(18, 28, 48, 0.24)');
        mist.addColorStop(1, 'rgba(6, 9, 17, 0)');
        target.fillStyle = mist;
        target.fillRect(0, 0, drawW, drawH);
      }
    };
    paintAtmosphere(acc, lastTheme);

    const rng = createSeededRng(seed ^ 0x9e3779b9);
    const particles: InkParticle[] = Array.from({ length: 960 }, (_, i) => {
      const x = (rng() * 2 - 1) * 0.95;
      const y = (rng() * 2 - 1) * 0.95;
      return { x, y, px: x, py: y, hue: i % 4, speed: 0.65 + rng() * 0.75 };
    });

    let sx = 0.12;
    let sy = -0.17;
    let jx = 0.25;
    let jy = 0.15;
    let fx = 0.18;
    let fy = -0.22;
    let time = seedParams.phaseSeed;
    let raf = 0;

    const plotSymmetricPoint = (
      nx: number,
      ny: number,
      rgb: string,
      alpha: number,
      dotSize = 1.15,
      mirror = false
    ) => {
      acc.fillStyle = `rgba(${rgb}, ${alpha})`;
      if (symmetry <= 1) {
        acc.fillRect(cx + nx * scaleR, cy + ny * scaleR, dotSize, dotSize);
        return;
      }
      for (let s = 0; s < symmetry; s++) {
        const ang = (s * Math.PI * 2) / symmetry;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const rx = nx * ca - ny * sa;
        const ry = nx * sa + ny * ca;
        acc.fillRect(cx + rx * scaleR, cy + ry * scaleR, dotSize, dotSize);
        if (mirror) {
          const mx = nx * ca + ny * sa;
          const my = nx * sa - ny * ca;
          acc.fillRect(cx + mx * scaleR, cy + my * scaleR, dotSize, dotSize);
        }
      }
    };

    const depositSilkBatch = (u: number, v: number, energy: number, batchScale = 1) => {
      const isDay = (document.documentElement.dataset.theme || 'night') === 'day';
      const cols = isDay ? palette.dayColors : palette.nightColors;
      acc.globalCompositeOperation = isDay ? 'source-over' : 'lighter';

      if (archetype.id === 'silkVeil') {
        const a = seedParams.a + u * 0.14 + Math.sin(time * 0.22) * 0.04;
        const b = seedParams.b + v * 0.14 + Math.cos(time * 0.19) * 0.04;
        const c = seedParams.c - u * 0.1;
        const d = seedParams.d + v * 0.1 + energy * 0.12;
        const iters = Math.floor((4200 * batchScale) / Math.max(1, Math.sqrt(symmetry)));
        const spanX = Math.min(scaleR * .66, drawW * .45 / (1 + Math.abs(c)));
        const spanY = Math.min(scaleR * .54, drawH * .45 / (1 + Math.abs(d)));

        for (let i = 0; i < iters; i++) {
          const nx = Math.sin(a * sy) + c * Math.cos(a * sx);
          const ny = Math.sin(b * sx) + d * Math.cos(b * sy);
          sx = nx;
          sy = ny;

          const foldPhase = Math.sin(nx * 1.45 + ny * 1.25 + i * 0.002) * 0.5 + 0.5;
          const cIdx = Math.min(3, Math.floor(foldPhase * 4));

          if (symmetry <= 1) {
            const px = cx + (nx - (seed === 0x4a9e2b ? .31 : 0)) * spanX;
            const py = cy + ny * spanY;
            acc.fillStyle = `rgba(${cols[cIdx]}, ${isDay ? 0.062 : 0.036})`;
            acc.fillRect(px, py, 1.18, 1.18);
          } else {
            plotSymmetricPoint(
              nx * 0.48,
              ny * 0.48,
              cols[cIdx],
              isDay ? 0.09 : 0.054,
              1.15,
              symmetry >= 5
            );
          }
        }
      } else if (archetype.id === 'juliaNebula') {
        const cr = -0.745 + u * 0.42 + Math.cos(time * 0.28) * 0.06;
        const ci = 0.186 + v * 0.42 + Math.sin(time * 0.23) * 0.06;
        const deg = seedParams.juliaK;
        const iters = Math.floor((2600 * batchScale) / Math.max(1, Math.sqrt(symmetry)));

        for (let i = 0; i < iters; i++) {
          const dx = jx - cr;
          const dy = jy - ci;
          const r = Math.pow(Math.hypot(dx, dy), 1 / deg);
          const theta = Math.atan2(dy, dx) / deg;
          const branch = Math.floor(rng() * deg);
          const ang = theta + (branch * Math.PI * 2) / deg;
          jx = r * Math.cos(ang);
          jy = r * Math.sin(ang);

          const trap = Math.min(Math.abs(jx), Math.abs(jy));
          const cIdx = trap < 0.08 ? 0 : r > 0.85 ? 2 : i % 2 === 0 ? 1 : 3;
          plotSymmetricPoint(jx * 0.7, jy * 0.7, cols[cIdx], isDay ? 0.1 : 0.062, 1.18);
        }
      } else if (archetype.id === 'fractalFlame') {
        const symN = Math.max(2, symmetry);
        const iters = Math.floor((2400 * batchScale) / Math.sqrt(symN));
        const swirlSpin = 1.15 + u * 0.9 + Math.sin(time * 0.3) * 0.18;
        const sphShift = 0.35 + v * 0.45;

        for (let i = 0; i < iters; i++) {
          const fn = Math.floor(rng() * 3);
          if (fn === 0) {
            const r2 = fx * fx + fy * fy + 0.08;
            const nx = fx * Math.sin(r2 * swirlSpin) - fy * Math.cos(r2 * swirlSpin);
            const ny = fx * Math.cos(r2 * swirlSpin) + fy * Math.sin(r2 * swirlSpin);
            fx = nx * 0.82 + 0.22;
            fy = ny * 0.82 - 0.14;
          } else if (fn === 1) {
            const r2 = Math.max(0.14, fx * fx + fy * fy);
            fx = (fx / r2) * 0.52 - sphShift;
            fy = (fy / r2) * 0.52 + u * 0.25;
          } else {
            fx = Math.sin(fx * 2.1 + time * 0.25) * 0.78;
            fy = Math.sin(fy * 2.1 - v * 1.2) * 0.78;
          }
          plotSymmetricPoint(
            fx * 0.66,
            fy * 0.66,
            cols[fn % 4],
            isDay ? 0.09 : 0.058,
            1.18,
            true
          );
        }
      } else if (archetype.id === 'cymaticInk') {
        const stepCount = Math.max(1, Math.round(batchScale));

        for (let b = 0; b < stepCount; b++) {
          for (let i = 0; i < particles.length; i++) {
            const pt = particles[i];
            pt.px = pt.x;
            pt.py = pt.y;

            const [vx, vy] = hamiltonianFlowVelocity(pt.x + .45 * u, pt.y + .45 * v, time);
            pt.x += vx * .011 * pt.speed;
            pt.y += vy * .011 * pt.speed;

            if (Math.hypot(pt.x, pt.y) > .94) {
              const angle = rng() * Math.PI * 2;
              const radius = Math.sqrt(rng()) * .94;
              pt.x = radius * Math.cos(angle);
              pt.y = radius * Math.sin(angle);
              pt.px = pt.x;
              pt.py = pt.y;
              continue;
            }

            acc.beginPath();
            acc.moveTo(cx + pt.px * scaleR * 1.14, cy + pt.py * scaleR * 1.14);
            acc.lineTo(cx + pt.x * scaleR * 1.14, cy + pt.y * scaleR * 1.14);
            acc.strokeStyle = `rgba(${cols[pt.hue]}, ${isDay ? 0.28 : 0.24})`;
            acc.lineWidth = pt.hue === 0 ? 1.15 : 0.72;
            acc.stroke();
          }
        }
      }
    };

    // Pre-warm silky accumulation modes so frame 1 is immediately museum-lush
    if (
      archetype.id === 'silkVeil' ||
      archetype.id === 'juliaNebula' ||
      archetype.id === 'fractalFlame' ||
      archetype.id === 'cymaticInk'
    ) {
      for (let w = 0; w < 22; w++) {
        time += 0.012;
        depositSilkBatch(smoothUV.current.u, smoothUV.current.v, 0.14, 0.95);
      }
    }

    // Painterly Luminous Frost-Bloom Snowflake (organic curved ice mist + delicate tapered crystal)
    const drawFrostBloom = (u: number, v: number, isDay: boolean, energy: number) => {
      const colors = isDay ? palette.dayColors : palette.nightColors;
      const arms = symmetry;
      const phase = time * 0.025;
      const theta = seedParams.branchAngle + u * 0.2;
      const density = seedParams.frostDensity + v * 0.14;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(phase);

      // Soft volumetric halo bloom behind crystal
      const bloom = ctx.createRadialGradient(0, 0, 2, 0, 0, scaleR * 1.05);
      if (isDay) {
        bloom.addColorStop(0, `rgba(${colors[0]}, 0.08)`);
        bloom.addColorStop(0.55, `rgba(${colors[2]}, 0.03)`);
        bloom.addColorStop(1, 'rgba(245, 243, 236, 0)');
      } else {
        bloom.addColorStop(0, `rgba(${colors[1]}, 0.22)`);
        bloom.addColorStop(0.42, `rgba(${colors[2]}, 0.08)`);
        bloom.addColorStop(1, 'rgba(6, 9, 17, 0)');
      }
      ctx.fillStyle = bloom;
      ctx.beginPath();
      ctx.arc(0, 0, scaleR * 1.05, 0, Math.PI * 2);
      ctx.fill();

      // Delicate crystalline dendritic filigree with tapered organic glow
      const levels = Array.from({ length: 4 }, () => new Path2D());
      const starNodes: [number, number, number][] = [];

      const grow = (x: number, y: number, dir: number, len: number, lvl: number) => {
        const dx = Math.cos(dir);
        const dy = Math.sin(dir);
        const ex = x + len * dx;
        const ey = y + len * dy;
        levels[lvl].moveTo(x, y);
        levels[lvl].lineTo(ex, ey);
        if (lvl === 0) starNodes.push([ex, ey, 2.4]);
        else if (lvl === 1 && len > 24) starNodes.push([ex, ey, 1.3]);

        if (lvl === 3 || len < 8) return;
        const count = [13, 5, 2][lvl];
        for (let i = 1; i < count; i++) {
          const r = i / count;
          const w = weierstrassMandelbrot(r * 3.1 + time * 0.02, 1.38, 1.618034, 5, seed % 97);
          const env = Math.sin(r * Math.PI) * 0.44;
          const child = len * Math.min(env * (0.62 + 0.52 * Math.abs(w)) * density * (1 + energy * 0.1), (1 - r) * 0.9);
          if (child < 6) continue;
          const bx = x + len * r * dx;
          const by = y + len * r * dy;
          for (const sign of [-1, 1]) grow(bx, by, dir + sign * theta, child, lvl + 1);
        }
      };

      grow(0, 0, 0, scaleR * 0.94, 0);

      ctx.lineCap = 'round';
      for (let i = 0; i < arms; i++) {
        // Soft atmospheric aura pass
        if (!isDay) {
          ctx.lineWidth = 4.2;
          ctx.strokeStyle = `rgba(${colors[1]}, 0.09)`;
          ctx.stroke(levels[0]);
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = `rgba(${colors[2]}, 0.06)`;
          ctx.stroke(levels[1]);
        }
        const widths = [1.35, 0.88, 0.55, 0.36];
        const alphas = isDay ? [0.85, 0.68, 0.46, 0.28] : [0.92, 0.74, 0.52, 0.3];
        const cMap = [1, 2, 0, 3];
        levels.forEach((p, lvl) => {
          ctx.lineWidth = widths[lvl];
          ctx.strokeStyle = `rgba(${colors[cMap[lvl]]}, ${alphas[lvl]})`;
          ctx.stroke(p);
        });
        for (const [nx, ny, nr] of starNodes) {
          ctx.beginPath();
          ctx.arc(nx, ny, nr, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${colors[0]}, ${isDay ? 0.75 : 0.9})`;
          ctx.fill();
        }
        ctx.rotate((Math.PI * 2) / arms);
      }

      ctx.restore();
    };

    let lastTick = 0;
    let frames = 0;
    let visible = true;
    const schedule = () => {
      if (visible && !raf && ((!reduced.matches && !freeze.current) || frames < 1)) raf = requestAnimationFrame(render);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(canvas);

    const render = () => {
      raf = 0;
      const curTheme = document.documentElement.dataset.theme || 'night';
      const now = performance.now();
      const activeRipples = rippleRef?.current.filter((r) => now - r.born < 1600) ?? [];
      if (rippleRef) rippleRef.current = activeRipples;

      if (!visible || ((reduced.matches || freeze.current) && frames >= 1 && curTheme === lastTheme)) {
        return;
      }

      const delta = lastTick ? Math.min((now-lastTick)/1000,.05) : 1/60;
      lastTick = now;
      frames++;
      if (curTheme !== lastTheme) {
        frames = 0;
        lastTheme = curTheme;
        paintAtmosphere(acc, curTheme);
        if (
          archetype.id === 'silkVeil' ||
          archetype.id === 'juliaNebula' ||
          archetype.id === 'fractalFlame' ||
          archetype.id === 'cymaticInk'
        ) {
          for (let w = 0; w < 18; w++) {
            depositSilkBatch(smoothUV.current.u, smoothUV.current.v, 0.12, 0.9);
          }
        }
      }

      const isDay = curTheme === 'day';
      const cols = isDay ? palette.dayColors : palette.nightColors;

      const bins = chamberEngine.sampleFftBins();
      const fftEnergy = bins.reduce((a, b) => a + b, 0) / Math.max(1, bins.length);
      time += delta * (.86 + fftEnergy * 1.2);

      const targetU = pointerRef.current.active
        ? pointerRef.current.x
        : Math.sin(time * 0.28) * 0.34 + Math.cos(time * 0.17) * 0.14;
      const targetV = pointerRef.current.active
        ? pointerRef.current.y
        : Math.cos(time * 0.23) * 0.32 + Math.sin(time * 0.14) * 0.14;

      const du = targetU - smoothUV.current.u;
      const dv = targetV - smoothUV.current.v;
      const follow = 1-Math.exp(-delta*5.8);
      smoothUV.current.u += du * follow;
      smoothUV.current.v += dv * follow;
      const motionSpeed = Math.hypot(du, dv);

      const u = smoothUV.current.u;
      const v = smoothUV.current.v;

      if (archetype.id === 'snowCrystal') {
        paintAtmosphere(ctx, curTheme);
        drawFrostBloom(u, v, isDay, fftEnergy);
      } else {
        const isGeometricRibbon =
          archetype.id === 'mobiusPearls' ||
          archetype.id === 'torusRibbon' ||
          archetype.id === 'riemannLoom';

        if (isGeometricRibbon) {
          acc.globalCompositeOperation = preview ? 'destination-out' : 'source-over';
          acc.fillStyle = isDay ? 'rgba(245, 243, 236, 0.28)' : 'rgba(6, 9, 17, 0.26)';
          acc.fillRect(0, 0, drawW, drawH);
          acc.globalCompositeOperation = isDay ? 'source-over' : 'lighter';

          if (archetype.id === 'mobiusPearls') {
            const wx = Math.max(-0.62, Math.min(0.62, u * 0.56));
            const wy = Math.max(-0.62, Math.min(0.62, v * 0.56));
            const rotPhi = time * 0.13;
            const diskScale = (scaleR * 0.98) / PEARL_UNIT_R;

            for (let i = 0; i < basePearls.length; i++) {
              const pc = basePearls[i];
              if (pc.depth > 5) continue;
              const tr = mobiusTransformDiskCircle(pc, PEARL_UNIT_R, wx, wy, rotPhi);
              const sr = tr.r * diskScale;
              if (sr < 0.75) continue;

              const sxPos = cx + tr.x * diskScale;
              const syPos = cy + tr.y * diskScale;
              const cIdx = pc.depth % 4;

              if (sr > scaleR * 0.14 && pc.depth <= 2) {
                acc.beginPath();
                acc.arc(sxPos, syPos, sr, 0, Math.PI * 2);
                acc.fillStyle = `rgba(${cols[cIdx]}, ${isDay ? 0.05 : 0.04})`;
                acc.fill();
              }
              acc.beginPath();
              acc.arc(sxPos, syPos, sr, 0, Math.PI * 2);
              acc.strokeStyle = `rgba(${cols[cIdx]}, ${
                pc.depth <= 1 ? (isDay ? 0.74 : 0.66) : pc.depth <= 3 ? (isDay ? 0.45 : 0.4) : 0.24
              })`;
              acc.lineWidth = pc.depth <= 1 ? 1.1 : 0.58;
              acc.stroke();
            }
          } else if (archetype.id === 'torusRibbon') {
            const p = seedParams.knotP;
            const q = seedParams.knotQ;
            const strands = 26;
            const steps = 150;
            const tiltX = 0.65 + v * 0.9;
            const tiltY = time * 0.34 + u * 1.2;

            for (let st = 0; st < strands; st++) {
              const phase = (st / strands) * Math.PI * 0.55;
              acc.beginPath();
              for (let s = 0; s <= steps; s++) {
                const t = (s / steps) * Math.PI * 2;
                const rTube = 0.38 + 0.16 * Math.cos(q * t + phase);
                const x3 = rTube * Math.cos(p * t);
                const y3 = rTube * Math.sin(p * t);
                const z3 = 0.24 * Math.sin(q * t + phase);

                const rx1 = x3 * Math.cos(tiltY) - z3 * Math.sin(tiltY);
                const rz1 = x3 * Math.sin(tiltY) + z3 * Math.cos(tiltY);
                const ry2 = y3 * Math.cos(tiltX) - rz1 * Math.sin(tiltX);
                const rz2 = y3 * Math.sin(tiltX) + rz1 * Math.cos(tiltX);
                const persp = 1.65 / Math.max(0.65, 1.45 - rz2);

                const px = cx + rx1 * persp * scaleR * 1.24;
                const py = cy + ry2 * persp * scaleR * 1.24;
                if (s === 0) acc.moveTo(px, py);
                else acc.lineTo(px, py);
              }
              acc.strokeStyle = `rgba(${cols[st % 4]}, ${isDay ? 0.3 : 0.22})`;
              acc.lineWidth = st % 5 === 0 ? 1.1 : 0.58;
              acc.stroke();
            }
          } else {
            const tStart = 11.5 + (u + 1) * 9.5 + Math.sin(time * 0.18) * 2.2;
            const tSpan = 22 + (v + 1) * 8;
            const spiral = sampleRiemannEtaSpiral(tStart, tSpan, 440, 60);
            const etaScale = scaleR / spiral.reduce((r, pt) => Math.max(r, Math.hypot(pt.x, pt.y)), .001);
            const symN = Math.max(1, symmetry);

            for (let s = 0; s < symN; s++) {
              const ang = (s * Math.PI * 2) / symN + time * 0.08;
              const ca = Math.cos(ang);
              const sa = Math.sin(ang);
              acc.beginPath();
              for (let i = 0; i < spiral.length; i++) {
                const pt = spiral[i];
                const rx = pt.x * ca - pt.y * sa;
                const ry = pt.x * sa + pt.y * ca;
                const px = cx + rx * etaScale;
                const py = cy + ry * etaScale;
                if (i === 0) acc.moveTo(px, py);
                else acc.lineTo(px, py);
              }
              acc.strokeStyle = `rgba(${cols[s % 4]}, ${isDay ? 0.5 : 0.4})`;
              acc.lineWidth = 0.95;
              acc.stroke();

              spiral.forEach((pt, idx) => {
                if (pt.zeroProximity > 0.75 && idx % 4 === 0) {
                  const rx = pt.x * ca - pt.y * sa;
                  const ry = pt.x * sa + pt.y * ca;
                  acc.beginPath();
                  acc.arc(cx + rx * etaScale, cy + ry * etaScale, 2.4, 0, Math.PI * 2);
                  acc.fillStyle = `rgba(${cols[0]}, 0.85)`;
                  acc.fill();
                }
              });
            }
          }
        } else {
          const fadeAlpha = Math.min(0.12, 0.022 + motionSpeed * 0.36 + fftEnergy * 0.028);
          acc.globalCompositeOperation = preview ? 'destination-out' : 'source-over';
          acc.fillStyle = isDay
            ? `rgba(245, 243, 236, ${fadeAlpha})`
            : `rgba(6, 9, 17, ${fadeAlpha})`;
          acc.fillRect(0, 0, drawW, drawH);
          depositSilkBatch(u, v, fftEnergy, 1.0);
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, drawW, drawH);
        ctx.drawImage(accCanvas, 0, 0, drawW, drawH);
      }


      // Subtle audio-reactive luminous aura when Chamber Music is playing
      if (fftEnergy > 0.012) {
        const pulse = Math.min(1, fftEnergy * 2.2);
        const auraR = scaleR * (0.65 + pulse * 0.42);
        const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, auraR);
        aura.addColorStop(0, `rgba(${cols[0]}, ${(pulse * (isDay ? 0.08 : 0.14)).toFixed(3)})`);
        aura.addColorStop(0.55, `rgba(${cols[1]}, ${(pulse * (isDay ? 0.03 : 0.06)).toFixed(3)})`);
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Luminous Harmonic Ripple Wave on Pure-Intonation chime or direct canvas touch
      for (const rp of activeRipples) {
        const progress = (now - rp.born) / 1600;
        const ease = 1 - Math.pow(1 - progress, 3);
        const rx = rp.x !== undefined ? rp.x * drawW : cx;
        const ry = rp.y !== undefined ? rp.y * drawH : cy;
        const r = scaleR * (0.06 + ease * 1.18);
        const alpha = (1 - progress) * (1 - progress) * 0.65;
        ctx.beginPath();
        ctx.arc(rx, ry, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${cols[0]}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.15 * (1 - progress * 0.5);
        ctx.stroke();

        // Delicate secondary harmonic echo ring (octave overtone)
        if (progress > 0.08) {
          const p2 = Math.min(1, (progress - 0.08) / 0.92);
          const r2 = scaleR * (0.04 + (1 - Math.pow(1 - p2, 3)) * 0.72);
          ctx.beginPath();
          ctx.arc(rx, ry, r2, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${cols[1]}, ${((1 - p2) * (1 - p2) * 0.36).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      if (preview) { schedule(); return; }

      schedule();
    };

    const themeObserver = new MutationObserver(() => {
      frames = 0;
      cancelAnimationFrame(raf);
      render();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    resume.current = schedule;
    reduced.addEventListener('change', schedule);
    render();
    return () => {
      reduced.removeEventListener('change', schedule);
      resume.current = null;
      themeObserver.disconnect();
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [
    drawW,
    drawH,
    archetype,
    symmetry,
    palette,
    seed,
    seedParams,
    basePearls,
    preview,
    pointerRef,
    paused,
    canvasRefExternal,
    rippleRef,
  ]);

  return (
    <canvas
      ref={localCanvasRef}
      onPointerEnter={() => {
        pointerRef.current.active = true;
      }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
        pointerRef.current.x = Math.max(-1, Math.min(1, nx));
        pointerRef.current.y = Math.max(-1, Math.min(1, ny));
        pointerRef.current.active = true;
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
        const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
        const hk = octave.reduce((best, note) => Math.abs(rx - note.pitch) < Math.abs(rx - best.pitch) ? note : best);
        rippleRef?.current.push({ born: performance.now(), ratio: hk.p / hk.q, x: rx, y: ry });
        chamberEngine.playIntervalChime(hk.p, hk.q, 261.63);
      }}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        touchAction: 'none',
      }}
      title="移动改变形态，点击试奏"
    />
  );
}

const useArtwork = historyChoice(0);
const useSymmetry = historyChoice<number>(ART_ARCHETYPES[0].defaultSym);
const usePigment = historyChoice(0);
const useSeed = historyChoice(0x4a9e2b);

export function AstrolabeFolioSeal(props: Pick<Parameters<typeof Overture>[0], 'onPlay' | 'onNote' | 'playing' | 'sounding' | 'preview'>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const rippleRef = useRef<RippleWave[]>([]);
  const [archIdx, setArchIdx] = useArtwork();
  const [symmetry, setSymmetry] = useSymmetry();
  const [palIdx, setPalIdx] = usePigment();
  const [seed, setSeed] = useSeed();

  const [fullscreen, setFullscreen] = useState(false);
  const [playing, setPlaying] = useState(chamberEngine.getState().playing);
  const modalCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => chamberEngine.subscribe(state => setPlaying(state.playing)), []);

  const activeArch = ART_ARCHETYPES[archIdx] ?? ART_ARCHETYPES[0];
  const activePal = MASTER_PALETTES[palIdx] ?? MASTER_PALETTES[0];
  const sbPath = sternBrocotPath(activeArch.p, activeArch.q, 8);
  const gradus = eulerGradusSuavitatis(activeArch.p, activeArch.q);

  const fixedSymmetry = ['mobiusPearls', 'torusRibbon', 'cymaticInk'].includes(activeArch.id);
  const [compact, setCompact] = useState(() => matchMedia('(max-width: 600px)').matches);
  useEffect(() => {
    const media = matchMedia('(max-width: 600px)');
    const sync = () => setCompact(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  const keepExposure = useCallback(() => {
    const canvas = modalCanvasRef.current;
    if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const frame = canvas.parentElement!;
    frame.querySelector('.exposure')?.remove();
    const previous = document.createElement('canvas');
    previous.width = canvas.width;
    previous.height = canvas.height;
    previous.className = 'exposure';
    previous.getContext('2d')?.drawImage(canvas,0,0);
    previous.onanimationend = previous.onanimationcancel = () => previous.remove();
    frame.appendChild(previous);
  }, []);
  const mutateNewSeed = useCallback(() => {
    keepExposure();
    const nextSeed = ((Math.random() * 0xffffffff) >>> 0) || 0x7f3a91;
    const nextSym = SYMMETRY_OPTIONS[Math.floor(Math.random() * SYMMETRY_OPTIONS.length)];
    const nextPal = Math.floor(Math.random() * MASTER_PALETTES.length);
    setSeed(nextSeed);
    setSymmetry(fixedSymmetry ? activeArch.defaultSym : nextSym);
    setPalIdx(nextPal);
    chamberEngine.playIntervalChime(activeArch.p, activeArch.q, 261.63);
  }, [activeArch, fixedSymmetry, keepExposure]);

  const exportArtworkPng = (targetCanvas: HTMLCanvasElement | null) => {
    if (!targetCanvas) return;
    const url = targetCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `yujok-${activeArch.id}-${seed.toString(16)}.png`;
    a.click();
  };

  return (
    <>
      <Overture
        {...props}
        paused={fullscreen}
        onOpen={() => {
          if (props.playing) props.onPlay();
          setFullscreen(true);
          dialog.current?.showModal();
        }}
      />

      {/* Fullscreen Interactive Kunsthalle Studio Dialog */}
      <dialog
        ref={dialog}
        className="studio-dialog"
        aria-label="分形画室"
        onClose={() => setFullscreen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        {fullscreen && (
          <div className="astrolabe-folio-seal">
            <div className="studio-head">
              <h2 className="serif-h3">{activeArch.shortZh}</h2>
              <div className="studio-actions">
                <button type="button" onClick={mutateNewSeed}>换一幅</button>
                <button type="button" onClick={() => exportArtworkPng(modalCanvasRef.current)}>保存 PNG</button>
                <button type="button" onClick={() => dialog.current?.close()}>关闭</button>
              </div>
            </div>
            <div className="studio-frame">
              <GenerativeSilkCanvas
                width={compact ? 486 : 868}
                height={470}
                archetype={activeArch}
                symmetry={symmetry}
                palette={activePal}
                seed={seed}
                rippleRef={rippleRef}
                canvasRefExternal={modalCanvasRef}
              />
            </div>

            <div className="studio-choices">
              <div className="studio-works">
                {ART_ARCHETYPES.map((arch, idx) => (
                  <button
                    key={arch.id}
                    type="button"
                    aria-pressed={idx === archIdx}
                    className={`chip ${idx === archIdx ? 'active' : ''}`}
                    onClick={() => {
                      if (idx !== archIdx) keepExposure();
                      setArchIdx(idx);
                      setSymmetry(arch.defaultSym);
                      chamberEngine.playIntervalChime(arch.p, arch.q, 261.63);
                    }}
                  >
                    {arch.shortZh}
                  </button>
                ))}
              </div>
              <div className="studio-settings">
                <label>配色
                  <select aria-label="画室配色" value={palIdx} onChange={e => { keepExposure(); setPalIdx(Number(e.target.value)); }}>
                    {MASTER_PALETTES.map((pal, i) => <option value={i} key={pal.id}>{pal.label}</option>)}
                  </select>
                </label>
                <label>旋转对称
                  <select aria-label="旋转对称" disabled={fixedSymmetry} value={symmetry}
                    onChange={e => {
                      const n = Number(e.target.value);
                      keepExposure();
                      setSymmetry(n);
                      chamberEngine.playVernierDetent(n / 8);
                    }}>
                    {SYMMETRY_OPTIONS.map(n => <option key={n} value={n}>{n === 1 ? '原形' : `${n} 重`}</option>)}
                  </select>
                </label>
              </div>
            </div>

            <div className="astrolabe-caption">
              <div className="studio-meta">
                <span>
                  {activeArch.titleZh} · {activeArch.p}:{activeArch.q}
                </span>
                <button type="button" className="text-action" onClick={() => chamberEngine.togglePlay()}>
                  {playing ? '暂停室内乐' : '演奏室内乐'}
                </button>
              </div>
              <p>{activeArch.poetics}</p>
              <div className="mono-num">{activeArch.formula} · SB({sbPath}) · G={gradus}</div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
