import { useEffect, useRef } from 'react';
import { chamberEngine } from '../../features/audio/chamberEngine';
import {
  createSeededRng,
  generateKleinianIndraPearls,
  hamiltonianFlowVelocity,
  mobiusTransformDiskCircle,
  sampleRiemannEtaSpiral,
  weierstrassMandelbrot,
} from '../../features/math/fractalHarmonics';
import type { ArtArchetypeId } from './AstrolabeFolioSeal';

export interface ManifoldPalette {
  nightColors: [string, string, string, string];
  dayColors: [string, string, string, string];
}

export interface RippleEvent {
  born: number;
  x: number; // normalized [0, 1]
  y: number; // normalized [0, 1]
}

interface TargetPoint {
  x: number; // normalized around center [-1, 1]
  y: number;
  z: number; // depth [0.3, 1.3] for subtle size/alpha parallax
  colorIdx: number; // 0..3
  size: number;
  alpha: number;
}

// Curated celestial poise above the snowy mountain horizon (refined scale, subtle asymmetry, pure breathing room)
const ARCHETYPE_COMPOSITION: Record<
  ArtArchetypeId,
  { ox: number; oy: number; scale: number; driftAmp: number }
> = {
  silkVeil: { ox: 0.52, oy: 0.39, scale: 0.33, driftAmp: 0.015 },
  snowCrystal: { ox: 0.48, oy: 0.38, scale: 0.29, driftAmp: 0.01 },
  mobiusPearls: { ox: 0.53, oy: 0.39, scale: 0.29, driftAmp: 0.008 },
  cymaticInk: { ox: 0.5, oy: 0.41, scale: 0.44, driftAmp: 0.02 },
  juliaNebula: { ox: 0.47, oy: 0.38, scale: 0.31, driftAmp: 0.013 },
  torusRibbon: { ox: 0.52, oy: 0.38, scale: 0.3, driftAmp: 0.011 },
  fractalFlame: { ox: 0.49, oy: 0.39, scale: 0.3, driftAmp: 0.014 },
  riemannLoom: { ox: 0.51, oy: 0.38, scale: 0.31, driftAmp: 0.012 },
};

const PARTICLE_COUNT = 2400;
const PEARL_UNIT_R = 220;

// Cached Indra's Pearls geometry (computed once)
let cachedPearls: ReturnType<typeof generateKleinianIndraPearls> | null = null;
function getPearls() {
  if (!cachedPearls) cachedPearls = generateKleinianIndraPearls(PEARL_UNIT_R, 0.46, 0);
  return cachedPearls;
}

/**
 * Sample N exact mathematical manifold points for any of the 8 archetypes.
 * Every point carries genuine mathematical structure, organic depth, and palette harmony.
 */
function sampleManifoldTargets(
  id: ArtArchetypeId,
  count: number,
  seed: number,
  symmetry: number
): TargetPoint[] {
  const rng = createSeededRng(seed ^ 0x51f2c3);
  const pts: TargetPoint[] = new Array(count);

  if (id === 'silkVeil') {
    const curated: [number, number, number, number][] = [
      [-1.4, 1.6, 1.0, 0.7],
      [1.7, 1.7, 0.6, 1.2],
      [-1.7, 1.8, -0.9, -0.4],
      [1.5, -1.8, 1.6, 0.9],
    ];
    const [a, b, c, d] = curated[seed === 0x4a9e2b ? 0 : seed % curated.length];
    let x = 0.12;
    let y = -0.17;
    // Warm up onto chaotic attractor
    for (let k = 0; k < 40; k++) {
      const nx = Math.sin(a * y) + c * Math.cos(a * x);
      const ny = Math.sin(b * x) + d * Math.cos(b * y);
      x = nx;
      y = ny;
    }
    const normX = 1 / (1 + Math.abs(c));
    const normY = 1 / (1 + Math.abs(d));
    const centerShift = seed === 0x4a9e2b ? 0.24 : 0;
    for (let i = 0; i < count; i++) {
      const nx = Math.sin(a * y) + c * Math.cos(a * x);
      const ny = Math.sin(b * x) + d * Math.cos(b * y);
      x = nx;
      y = ny;
      const sx = (x - centerShift) * normX * 1.18;
      const sy = y * normY * 0.96;
      const fold = Math.sin(x * 1.3 + y * 1.1) * 0.5 + 0.5;
      pts[i] = {
        x: sx,
        y: sy,
        z: 0.55 + fold * 0.65,
        colorIdx: Math.min(3, Math.floor(fold * 4)),
        size: 0.95 + fold * 1.4,
        alpha: 0.34 + fold * 0.56,
      };
    }
  } else if (id === 'snowCrystal') {
    const arms = Math.max(3, symmetry <= 1 ? 6 : symmetry);
    const branchAngle = 0.58 + (rng() - 0.5) * 0.16;
    const perArm = Math.floor(count / arms);
    let idx = 0;
    for (let s = 0; s < arms; s++) {
      const baseAng = (s * Math.PI * 2) / arms - Math.PI * 0.5;
      const ca = Math.cos(baseAng);
      const sa = Math.sin(baseAng);
      for (let j = 0; j < perArm && idx < count; j++) {
        const r = Math.pow(rng(), 0.78) * 0.96;
        const w = weierstrassMandelbrot(r * 3.1, 1.38, 1.618034, 5, seed % 97);
        const env = Math.sin(r * Math.PI) * 0.42;
        const maxSide = Math.min(env * (0.55 + 0.55 * Math.abs(w)), (1 - r) * 0.88);
        const mode = rng();
        let lx = r;
        let ly = 0;
        let cIdx = 1;
        let sz = 1.25;
        if (mode < 0.24) {
          // Spine crystal
          ly = (rng() - 0.5) * 0.016;
          cIdx = 0;
          sz = 1.55;
        } else if (mode < 0.82) {
          // Primary dendritic side branch
          const t = rng();
          const sign = j % 2 === 0 ? 1 : -1;
          lx = r + t * maxSide * Math.cos(branchAngle);
          ly = sign * t * maxSide * Math.sin(branchAngle);
          cIdx = t > 0.72 ? 0 : 2;
          sz = 1.15 - t * 0.3;
        } else {
          // Secondary frost twig & floating ice-mist halo
          const t = rng() * 0.75;
          const sign = j % 2 === 0 ? 1 : -1;
          const sub = rng() * maxSide * 0.45;
          lx = r + t * maxSide * Math.cos(branchAngle) + sub * Math.cos(branchAngle * 1.9);
          ly = sign * (t * maxSide * Math.sin(branchAngle) + sub * Math.sin(branchAngle * 1.9));
          cIdx = 3;
          sz = 0.88;
        }
        pts[idx++] = {
          x: lx * ca - ly * sa,
          y: lx * sa + ly * ca,
          z: 0.65 + (1 - r * 0.4) * 0.5,
          colorIdx: cIdx,
          size: sz,
          alpha: 0.42 + (1 - r * 0.35) * 0.52,
        };
      }
    }
    while (idx < count) {
      const a = rng() * Math.PI * 2;
      const rr = 0.14 + rng() * 0.08;
      pts[idx++] = {
        x: Math.cos(a) * rr,
        y: Math.sin(a) * rr,
        z: 1.1,
        colorIdx: 0,
        size: 1.35,
        alpha: 0.72,
      };
    }
  } else if (id === 'mobiusPearls') {
    const pearls = getPearls().filter((c) => c.depth <= 4 && c.r > 2.2);
    // Distribute particles along tangent pearl circumferences weighted by radius
    const weights = pearls.map((c) => Math.pow(c.r, 0.72));
    const totalW = weights.reduce((a, b) => a + b, 0);
    let idx = 0;
    for (let k = 0; k < pearls.length && idx < count; k++) {
      const pc = pearls[k];
      const tr = mobiusTransformDiskCircle(pc, PEARL_UNIT_R, 0.22, -0.14, 0.35);
      const n = Math.max(3, Math.round((weights[k] / totalW) * count));
      const cxN = tr.x / PEARL_UNIT_R;
      const cyN = tr.y / PEARL_UNIT_R;
      const rN = tr.r / PEARL_UNIT_R;
      for (let j = 0; j < n && idx < count; j++) {
        const ang = (j / n) * Math.PI * 2 + rng() * 0.06;
        pts[idx++] = {
          x: cxN + Math.cos(ang) * rN,
          y: cyN + Math.sin(ang) * rN,
          z: pc.depth <= 1 ? 1.15 : 0.7 + (4 - pc.depth) * 0.1,
          colorIdx: pc.depth % 4,
          size: pc.depth <= 1 ? 1.55 : pc.depth <= 2 ? 1.18 : 0.9,
          alpha: pc.depth <= 1 ? 0.85 : pc.depth <= 2 ? 0.66 : 0.46,
        };
      }
    }
    while (idx < count) {
      const ang = rng() * Math.PI * 2;
      pts[idx++] = {
        x: Math.cos(ang) * 0.98,
        y: Math.sin(ang) * 0.98,
        z: 0.8,
        colorIdx: 0,
        size: 1.1,
        alpha: 0.55,
      };
    }
  } else if (id === 'cymaticInk') {
    // Sweeping horizontal Hamiltonian ink ribbons (landscape shan-shui flow!)
    const ribbons = 28;
    const perRibbon = Math.floor(count / ribbons);
    let idx = 0;
    for (let r = 0; r < ribbons; r++) {
      let x = -1.25 + (r % 3) * 0.12;
      let y = ((r / (ribbons - 1)) * 2 - 1) * 0.72;
      const cIdx = r % 4;
      for (let s = 0; s < perRibbon && idx < count; s++) {
        const [vx, vy] = hamiltonianFlowVelocity(x * 0.7, y * 0.85, 1.4 + (seed % 7) * 0.2);
        x += 0.028 + vx * 0.024;
        y += vy * 0.032;
        if (x > 1.32) x -= 2.6;
        pts[idx++] = {
          x: x * 0.98,
          y: y * 0.82,
          z: 0.65 + (s / perRibbon) * 0.5,
          colorIdx: cIdx,
          size: cIdx === 0 ? 1.45 : 1.05,
          alpha: 0.38 + Math.sin((s / perRibbon) * Math.PI) * 0.52,
        };
      }
    }
    while (idx < count) {
      pts[idx++] = { x: (rng() * 2 - 1) * 1.1, y: (rng() * 2 - 1) * 0.6, z: 0.6, colorIdx: 2, size: 1, alpha: 0.35 };
    }
  } else if (id === 'juliaNebula') {
    const cr = -0.745;
    const ci = 0.186;
    let jx = 0.25;
    let jy = 0.15;
    for (let k = 0; k < 40; k++) {
      const dx = jx - cr;
      const dy = jy - ci;
      const r = Math.sqrt(Math.hypot(dx, dy));
      const theta = Math.atan2(dy, dx) * 0.5 + (rng() > 0.5 ? Math.PI : 0);
      jx = r * Math.cos(theta);
      jy = r * Math.sin(theta);
    }
    for (let i = 0; i < count; i++) {
      const dx = jx - cr;
      const dy = jy - ci;
      const r = Math.sqrt(Math.hypot(dx, dy));
      const theta = Math.atan2(dy, dx) * 0.5 + (rng() > 0.5 ? Math.PI : 0);
      jx = r * Math.cos(theta);
      jy = r * Math.sin(theta);
      const trap = Math.min(Math.abs(jx), Math.abs(jy));
      pts[i] = {
        x: jx * 0.72,
        y: jy * 0.72,
        z: 0.6 + (1 - Math.min(1, trap)) * 0.55,
        colorIdx: trap < 0.08 ? 0 : r > 0.85 ? 2 : i % 2 === 0 ? 1 : 3,
        size: trap < 0.1 ? 1.55 : 1.05,
        alpha: trap < 0.1 ? 0.86 : 0.52,
      };
    }
  } else if (id === 'torusRibbon') {
    const p = 3;
    const q = 5;
    const strands = 24;
    const perStrand = Math.floor(count / strands);
    const tiltX = 0.68;
    const tiltY = 0.52;
    let idx = 0;
    for (let st = 0; st < strands; st++) {
      const phase = (st / strands) * Math.PI * 0.55;
      for (let s = 0; s < perStrand && idx < count; s++) {
        const t = (s / perStrand) * Math.PI * 2;
        const rTube = 0.4 + 0.17 * Math.cos(q * t + phase);
        const x3 = rTube * Math.cos(p * t);
        const y3 = rTube * Math.sin(p * t);
        const z3 = 0.25 * Math.sin(q * t + phase);
        const rx1 = x3 * Math.cos(tiltY) - z3 * Math.sin(tiltY);
        const rz1 = x3 * Math.sin(tiltY) + z3 * Math.cos(tiltY);
        const ry2 = y3 * Math.cos(tiltX) - rz1 * Math.sin(tiltX);
        const rz2 = y3 * Math.sin(tiltX) + rz1 * Math.cos(tiltX);
        const persp = 1.65 / Math.max(0.65, 1.45 - rz2);
        pts[idx++] = {
          x: rx1 * persp * 1.15,
          y: ry2 * persp * 1.15,
          z: 0.55 + (rz2 + 0.6) * 0.6,
          colorIdx: st % 4,
          size: st % 5 === 0 ? 1.45 : 1.0,
          alpha: 0.36 + Math.max(0, rz2 + 0.5) * 0.5,
        };
      }
    }
    while (idx < count) {
      pts[idx++] = pts[idx % Math.max(1, idx - 1)] ?? { x: 0, y: 0, z: 1, colorIdx: 0, size: 1, alpha: 0.5 };
    }
  } else if (id === 'fractalFlame') {
    const symN = Math.max(3, symmetry <= 1 ? 5 : symmetry);
    let fx = 0.18;
    let fy = -0.22;
    for (let i = 0; i < count; i++) {
      const fn = Math.floor(rng() * 3);
      if (fn === 0) {
        const r2 = fx * fx + fy * fy + 0.08;
        const nx = fx * Math.sin(r2 * 1.25) - fy * Math.cos(r2 * 1.25);
        const ny = fx * Math.cos(r2 * 1.25) + fy * Math.sin(r2 * 1.25);
        fx = nx * 0.82 + 0.22;
        fy = ny * 0.82 - 0.14;
      } else if (fn === 1) {
        const r2 = Math.max(0.14, fx * fx + fy * fy);
        fx = (fx / r2) * 0.52 - 0.35;
        fy = (fy / r2) * 0.52 + 0.12;
      } else {
        fx = Math.sin(fx * 2.1 + 0.4) * 0.78;
        fy = Math.sin(fy * 2.1 - 0.3) * 0.78;
      }
      const s = i % symN;
      const ang = (s * Math.PI * 2) / symN;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const px = (fx * ca - fy * sa) * 0.68;
      const py = (fx * sa + fy * ca) * 0.68;
      pts[i] = {
        x: px,
        y: py,
        z: 0.6 + (1 - Math.min(1, Math.hypot(px, py))) * 0.55,
        colorIdx: fn % 4,
        size: 1.0 + (fn === 0 ? 0.45 : 0.15),
        alpha: 0.42 + (1 - Math.min(1, Math.hypot(px, py) * 0.7)) * 0.46,
      };
    }
  } else {
    // riemannLoom
    const spiral = sampleRiemannEtaSpiral(12.2, 26, 620, 60);
    const maxR = spiral.reduce((m, pt) => Math.max(m, Math.hypot(pt.x, pt.y)), 0.001);
    const symN = Math.max(2, symmetry);
    let idx = 0;
    for (let i = 0; i < count; i++) {
      const s = i % symN;
      const sp = spiral[Math.floor((i / count) * spiral.length) % spiral.length];
      const ang = (s * Math.PI * 2) / symN;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const nx = (sp.x / maxR) * 0.94;
      const ny = (sp.y / maxR) * 0.94;
      const isZero = sp.zeroProximity > 0.72;
      pts[idx++] = {
        x: nx * ca - ny * sa,
        y: nx * sa + ny * ca,
        z: isZero ? 1.25 : 0.75,
        colorIdx: isZero ? 0 : s % 4,
        size: isZero ? 2.1 : 1.05,
        alpha: isZero ? 0.95 : 0.54,
      };
    }
  }

  return pts;
}

// Pre-render 4 tiny soft-glow sprite stamps so 2,400 particles render in < 1.5ms/frame!
function buildGlowSprites(colors: [string, string, string, string], isDay: boolean): HTMLCanvasElement[] {
  return colors.map((rgb) => {
    const sz = 16;
    const c = document.createElement('canvas');
    c.width = sz;
    c.height = sz;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(sz / 2, sz / 2, 0.5, sz / 2, sz / 2, sz / 2);
    if (isDay) {
      grad.addColorStop(0, `rgba(${rgb}, 0.95)`);
      grad.addColorStop(0.38, `rgba(${rgb}, 0.55)`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
    } else {
      grad.addColorStop(0, `rgba(255, 255, 255, 0.95)`);
      grad.addColorStop(0.28, `rgba(${rgb}, 0.85)`);
      grad.addColorStop(0.65, `rgba(${rgb}, 0.22)`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, sz, sz);
    return c;
  });
}

export function ParticleManifoldCanvas({
  archetypeId,
  seed,
  symmetry,
  palette,
  pointer,
  frozen,
  paused,
  rippleRef,
}: {
  archetypeId: ArtArchetypeId;
  seed: number;
  symmetry: number;
  palette: ManifoldPalette;
  pointer: React.RefObject<{ x: number; y: number; active: boolean }>;
  frozen: boolean;
  paused: boolean;
  rippleRef: React.MutableRefObject<RippleEvent[]>;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frozenRef = useRef(frozen);
  const pausedRef = useRef(paused);

  // Persistent particle state arrays (Float32Array for zero GC & blazing speed!)
  const stateRef = useRef<{
    px: Float32Array;
    py: Float32Array;
    vx: Float32Array;
    vy: Float32Array;
    tx: Float32Array;
    ty: Float32Array;
    tz: Float32Array;
    tSize: Float32Array;
    tAlpha: Float32Array;
    tColor: Uint8Array;
    delay: Float32Array;
    initialized: boolean;
    morphStart: number;
    scatterPhase: number;
    lastKey: string;
  } | null>(null);

  useEffect(() => {
    frozenRef.current = frozen;
  }, [frozen]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Trigger scatter-and-reform morph whenever archetype / seed / symmetry changes!
  useEffect(() => {
    if (!stateRef.current) {
      stateRef.current = {
        px: new Float32Array(PARTICLE_COUNT),
        py: new Float32Array(PARTICLE_COUNT),
        vx: new Float32Array(PARTICLE_COUNT),
        vy: new Float32Array(PARTICLE_COUNT),
        tx: new Float32Array(PARTICLE_COUNT),
        ty: new Float32Array(PARTICLE_COUNT),
        tz: new Float32Array(PARTICLE_COUNT),
        tSize: new Float32Array(PARTICLE_COUNT),
        tAlpha: new Float32Array(PARTICLE_COUNT),
        tColor: new Uint8Array(PARTICLE_COUNT),
        delay: new Float32Array(PARTICLE_COUNT),
        initialized: false,
        morphStart: performance.now(),
        scatterPhase: 0,
        lastKey: '',
      };
    }

    const st = stateRef.current;
    const key = `${archetypeId}:${seed}:${symmetry}`;
    if (st.lastKey === key) return;
    const isFirst = !st.initialized;
    st.lastKey = key;

    const targets = sampleManifoldTargets(archetypeId, PARTICLE_COUNT, seed, symmetry);
    const rng = createSeededRng((seed ^ archetypeId.length * 9973) >>> 0);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const t = targets[i];
      st.tx[i] = t.x;
      st.ty[i] = t.y;
      st.tz[i] = t.z;
      st.tSize[i] = t.size;
      st.tAlpha[i] = t.alpha;
      st.tColor[i] = t.colorIdx;
      // Organic staggered arrival based on distance from center + tiny jitter
      st.delay[i] = Math.min(0.42, Math.hypot(t.x, t.y) * 0.22 + rng() * 0.16);

      if (isFirst) {
        // First mount: gently settle from slight soft dispersion (instant beauty, zero blank wait!)
        st.px[i] = t.x + (rng() - 0.5) * 0.14;
        st.py[i] = t.y + (rng() - 0.5) * 0.14;
        st.vx[i] = 0;
        st.vy[i] = 0;
      } else {
        // SCATTER-AND-REFORM: Give each particle a graceful vortex + radial dispersion impulse!
        const ang = Math.atan2(st.py[i], st.px[i]) + (rng() - 0.5) * 1.4;
        const speed = 1.2 + rng() * 2.1;
        // Swirl tangential + outward burst
        st.vx[i] += Math.cos(ang) * speed - Math.sin(ang) * speed * 0.55;
        st.vy[i] += Math.sin(ang) * speed + Math.cos(ang) * speed * 0.55;
      }
    }

    st.initialized = true;
    st.morphStart = performance.now();
    st.scatterPhase = isFirst ? 0 : 1;
  }, [archetypeId, seed, symmetry]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let w = canvas.clientWidth || 1200;
    let h = canvas.clientHeight || 540;
    // Cap DPR at 1.5 for razor sharpness with 40% lower fill-rate cost (zero lag!)
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      w = Math.max(300, canvas.clientWidth || window.innerWidth);
      h = Math.max(260, canvas.clientHeight || 520);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let lastTheme = document.documentElement.dataset.theme || 'night';
    let sprites = buildGlowSprites(
      lastTheme === 'day' ? palette.dayColors : palette.nightColors,
      lastTheme === 'day'
    );

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(canvas);

    // Subtle ambient drifting stardust (36 motes, zero cost)
    const dustRng = createSeededRng(0x2b7e15);
    const dust = Array.from({ length: 36 }, () => ({
      x: dustRng(),
      y: dustRng(),
      r: 0.6 + dustRng() * 1.1,
      a: 0.14 + dustRng() * 0.28,
      vy: 0.008 + dustRng() * 0.015,
      ph: dustRng() * Math.PI * 2,
    }));

    // Smoothly interpolated composition center & scale (so even position glides when switching!)
    const compRef = { ox: 0.52, oy: 0.39, scale: 0.33 };
    const cursorSmooth = { x: 0.5, y: 0.5, alpha: 0 };

    let raf = 0;
    let lastNow = performance.now();
    let time = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || pausedRef.current) return;

      const dt = Math.min(0.033, Math.max(0.004, (now - lastNow) / 1000));
      lastNow = now;

      const curTheme = document.documentElement.dataset.theme || 'night';
      const isDay = curTheme === 'day';
      if (curTheme !== lastTheme) {
        lastTheme = curTheme;
        sprites = buildGlowSprites(isDay ? palette.dayColors : palette.nightColors, isDay);
      }

      const st = stateRef.current;
      if (!st || !st.initialized) return;

      const isCompact = w < 720;
      const targetComp = ARCHETYPE_COMPOSITION[archetypeId];
      const goalOx = isCompact ? 0.5 : targetComp.ox;
      const goalOy = isCompact ? 0.38 : targetComp.oy;
      const goalScale = isCompact ? targetComp.scale * 0.92 : targetComp.scale;

      // Smoothly glide composition center & scale across archetype changes!
      const compFollow = 1 - Math.exp(-dt * 4.5);
      compRef.ox += (goalOx - compRef.ox) * compFollow;
      compRef.oy += (goalOy - compRef.oy) * compFollow;
      compRef.scale += (goalScale - compRef.scale) * compFollow;

      const cx = w * compRef.ox;
      const cy = h * compRef.oy;
      const scaleR = Math.min(w, h * 1.25) * compRef.scale;

      // Transparent clear so particles float directly above the snowy mountain horizon!
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);

      const cols = isDay ? palette.dayColors : palette.nightColors;

      // Audio energy
      const bins = chamberEngine.sampleFftBins();
      const fftEnergy = bins.reduce((a, b) => a + b, 0) / Math.max(1, bins.length);
      if (!frozenRef.current && !reduced.matches) {
        time += dt * (0.85 + fftEnergy * 1.5);
      }

      // Active acoustic ripples
      const ripples = rippleRef.current.filter((rp) => now - rp.born < 1500);
      rippleRef.current = ripples;

      // Pointer position in manifold-local coordinates [-1.5, 1.5]
      const ptr = pointer.current;
      const ptrActive = !!(ptr && ptr.active);
      const ptrScreenX = ptrActive ? ((ptr.x + 1) * 0.5) * w : cx;
      const ptrScreenY = ptrActive ? ((ptr.y + 1) * 0.5) * h : cy;
      const ptrLocalX = (ptrScreenX - cx) / Math.max(1, scaleR);
      const ptrLocalY = (ptrScreenY - cy) / Math.max(1, scaleR);

      // Update particle physics (Scatter -> Reform -> Living Breath -> Interactive Swirl)
      const morphElapsed = (now - st.morphStart) / 1000;
      const isScattering = st.scatterPhase > 0 && morphElapsed < 0.34;
      const driftAmp = targetComp.driftAmp * (1 + fftEnergy * 1.8);
      const breatheRot = frozenRef.current || reduced.matches ? 0 : Math.sin(time * 0.22) * 0.08;
      const cosB = Math.cos(breatheRot);
      const sinB = Math.sin(breatheRot);

      const px = st.px;
      const py = st.py;
      const vx = st.vx;
      const vy = st.vy;
      const tx = st.tx;
      const ty = st.ty;
      const tz = st.tz;
      const tSize = st.tSize;
      const tAlpha = st.tAlpha;
      const tColor = st.tColor;
      const delay = st.delay;

      if (!frozenRef.current && !reduced.matches) {
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          let x = px[i];
          let y = py[i];
          let ux = vx[i];
          let uy = vy[i];

          // Rotating & gently breathing target
          const gx0 = tx[i] * cosB - ty[i] * sinB;
          const gy0 = tx[i] * sinB + ty[i] * cosB;
          const ph = i * 0.017 + time * 0.9;
          const gx = gx0 + Math.cos(ph) * driftAmp;
          const gy = gy0 + Math.sin(ph * 0.85) * driftAmp;

          if (isScattering) {
            // Phase 1: Graceful outward vortex scatter with light air drag
            const drag = Math.exp(-dt * 2.2);
            ux *= drag;
            uy *= drag;
          } else {
            // Phase 2 & 3: Critically-damped spring attraction back into exact mathematical manifold
            const localMorph = Math.max(0, morphElapsed - 0.26 - delay[i]);
            const pull = st.scatterPhase > 0 ? Math.min(1, localMorph * 2.4) : 1;
            const stiffness = 14 + pull * 26;
            const damping = Math.exp(-dt * (5.2 + pull * 2.4));
            ux = (ux + (gx - x) * stiffness * dt) * damping;
            uy = (uy + (gy - y) * stiffness * dt) * damping;
          }

          // Subtle interactive pointer swirl/parting (teamLab / Refik Anadol feel!)
          if (ptrActive) {
            const dx = x - ptrLocalX;
            const dy = y - ptrLocalY;
            const d2 = dx * dx + dy * dy;
            if (d2 < 0.14 && d2 > 0.0001) {
              const dist = Math.sqrt(d2);
              const force = (0.37 - dist) * 4.2 * dt;
              // Gentle tangential swirl + soft radial push
              ux += (dx / dist) * force * 0.65 - (dy / dist) * force * 0.55;
              uy += (dy / dist) * force * 0.65 + (dx / dist) * force * 0.55;
            }
          }

          // Acoustic ripple wave impulse when user clicks to play pure-intonation interval!
          for (let r = 0; r < ripples.length; r++) {
            const rp = ripples[r];
            const age = (now - rp.born) / 1000;
            if (age > 0.85) continue;
            const rlx = (rp.x * w - cx) / Math.max(1, scaleR);
            const rly = (rp.y * h - cy) / Math.max(1, scaleR);
            const dx = x - rlx;
            const dy = y - rly;
            const dist = Math.hypot(dx, dy);
            const waveR = age * 1.9;
            if (Math.abs(dist - waveR) < 0.14 && dist > 0.001) {
              const kick = (1 - age / 0.85) * 2.6 * dt;
              ux += (dx / dist) * kick;
              uy += (dy / dist) * kick;
            }
          }

          x += ux * dt;
          y += uy * dt;
          px[i] = x;
          py[i] = y;
          vx[i] = ux;
          vy[i] = uy;
        }
        if (morphElapsed > 2.2) st.scatterPhase = 0;
      }

      // 2. Render particles with pre-rendered soft glow sprites (ultra-fast!)
      ctx.globalCompositeOperation = isDay ? 'source-over' : 'lighter';
      const audioBoost = 1 + fftEnergy * 0.45;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const sx = cx + px[i] * scaleR;
        const sy = cy + py[i] * scaleR;
        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;
        const sz = (2.8 + tSize[i] * 2.6) * tz[i] * audioBoost;
        ctx.globalAlpha = Math.min(1, tAlpha[i] * (isDay ? 0.88 : 0.86));
        ctx.drawImage(sprites[tColor[i]], sx - sz * 0.5, sy - sz * 0.5, sz, sz);
      }

      // 3. Ambient drifting frost-dust across open sky
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        if (!frozenRef.current && !reduced.matches) {
          d.y += d.vy * dt;
          if (d.y > 1.02) d.y = -0.02;
        }
        const tw = 0.6 + 0.4 * Math.sin(time * 1.3 + d.ph);
        ctx.globalAlpha = d.a * tw * (isDay ? 0.45 : 0.78);
        ctx.fillStyle = `rgb(${cols[i % 2]})`;
        ctx.fillRect(d.x * w, d.y * h, d.r * 1.4, d.r * 1.4);
      }

      // 4. Acoustic ripple rings
      for (let r = 0; r < ripples.length; r++) {
        const rp = ripples[r];
        const prog = (now - rp.born) / 1500;
        const ease = 1 - Math.pow(1 - prog, 3);
        const rx = rp.x * w;
        const ry = rp.y * h;
        const rad = scaleR * (0.05 + ease * 1.12);
        ctx.globalAlpha = (1 - prog) * (1 - prog) * 0.55;
        ctx.strokeStyle = `rgb(${cols[0]})`;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.arc(rx, ry, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 5. Damped tha-ltd optical cursor ring
      const tAlphaC = ptrActive ? 1 : 0;
      cursorSmooth.alpha += (tAlphaC - cursorSmooth.alpha) * 0.14;
      if (ptrActive) {
        cursorSmooth.x += (ptrScreenX / w - cursorSmooth.x) * 0.18;
        cursorSmooth.y += (ptrScreenY / h - cursorSmooth.y) * 0.18;
      }
      if (cursorSmooth.alpha > 0.02) {
        const ox = cursorSmooth.x * w;
        const oy = cursorSmooth.y * h;
        ctx.globalAlpha = cursorSmooth.alpha * (isDay ? 0.34 : 0.4);
        ctx.strokeStyle = `rgb(${cols[0]})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.arc(ox, oy, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = cursorSmooth.alpha * 0.75;
        ctx.fillStyle = `rgb(${cols[0]})`;
        ctx.beginPath();
        ctx.arc(ox, oy, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [archetypeId, palette, pointer, rippleRef]);

  return (
    <canvas
      ref={canvasRef}
      className="manifold-stage-canvas"
      aria-hidden="true"
    />
  );
}
