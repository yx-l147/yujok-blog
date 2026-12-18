/* =========================================================================
 * yujok · SBW-HF Fractal Chamber & 5-Limit Stiff-String Synthesizer
 *
 * Implements docs/FRACTAL_HARMONIC_THEORY.md §1 & §3:
 *   - Fletcher Stiff-String PDE Dispersion: f_k = k * f_0 * sqrt(1 + B * k²), B = 1.8e-4
 *   - Weierstrass–Mandelbrot Spectral Scaling: a_k(D) = k^{-(5-2D)/2} * exp(-0.26*(k-1))
 *   - 1/f Pink-Spectrum Cathedral Impulse Response ConvolverNode + Soft Limiter
 *   - Sturmian (Fibonacci 1/φ) × Thue–Morse 3-Voice Self-Similar Mensuration Canon (1:2:4)
 *   - Stern–Brocot SL(2,Z) Path & Euler Gradus Suavitatis G(p,q) Live Telemetry
 * ========================================================================= */

import {
  eulerGradusSuavitatis,
  fibonacciSturmianBit,
  sternBrocotPath,
  thueMorseBit,
} from '../math/fractalHarmonics';

export type TuningReference = '432hz' | '440hz';
export type FractalTimbreDim = 1.22 | 1.38 | 1.58;

export interface ChamberMovement {
  id: string;
  numeral: string;
  title: string;
  subtitle: string;
  bpm: number;
  baseHz: number;
  triadIndices: [number, number, number]; // indices in scaleRatios for Tintinnabuli T-voice
  scaleRatios: [number, number][];
  pattern: number[];
  bassPattern: number[];
}

export const CHAMBER_MOVEMENTS: ChamberMovement[] = [
  {
    id: 'gymnopedie',
    numeral: 'I',
    title: 'Gymnopédie · 静夜独白',
    subtitle: 'Satie 三拍子大七度 × Sturmian 变奏',
    bpm: 64,
    baseHz: 146.8324, // D3
    triadIndices: [0, 2, 3],
    scaleRatios: [
      [1, 1],
      [9, 8],
      [5, 4],
      [3, 2],
      [5, 3],
      [15, 8],
      [2, 1],
      [9, 4],
      [5, 2],
    ],
    pattern: [2, 4, 5, 6, 4, 3, 5, 4, 2, 1, 3, 5],
    bassPattern: [0, 3, 0, 4],
  },
  {
    id: 'spiegel',
    numeral: 'II',
    title: 'Spiegel im Spiegel · 镜中镜',
    subtitle: 'Arvo Pärt 钟鸣对位 × Thue–Morse 镜映',
    bpm: 56,
    baseHz: 146.8324,
    triadIndices: [0, 2, 4],
    scaleRatios: [
      [1, 1],
      [9, 8],
      [5, 4],
      [4, 3],
      [3, 2],
      [5, 3],
      [15, 8],
      [2, 1],
      [5, 2],
      [3, 1],
    ],
    pattern: [4, 2, 5, 4, 6, 4, 7, 4, 8, 4, 7, 4, 6, 4, 5, 4],
    bassPattern: [0, 4, 0, 2],
  },
  {
    id: 'nocturne',
    numeral: 'III',
    title: 'Nocturne in D Minor · 雪落夜曲',
    subtitle: 'Chopin 小三度叹息 × 刚性弦泛音列',
    bpm: 66,
    baseHz: 146.8324,
    triadIndices: [0, 1, 3],
    scaleRatios: [
      [1, 1],
      [6, 5],
      [4, 3],
      [3, 2],
      [8, 5],
      [9, 5],
      [2, 1],
      [12, 5],
      [8, 3],
    ],
    pattern: [0, 3, 4, 6, 7, 6, 4, 3, 1, 3, 5, 6, 5, 3, 1, 0],
    bassPattern: [0, 1, 3, 0],
  },
  {
    id: 'pluie',
    numeral: 'IV',
    title: 'Claire de Pluie · 雨夜星河',
    subtitle: 'Debussy 利底亚 45:32 × Weierstrass 涟漪',
    bpm: 72,
    baseHz: 164.8138, // E3
    triadIndices: [0, 2, 4],
    scaleRatios: [
      [1, 1],
      [9, 8],
      [5, 4],
      [45, 32],
      [3, 2],
      [5, 3],
      [15, 8],
      [2, 1],
      [9, 4],
    ],
    pattern: [2, 3, 4, 6, 8, 6, 4, 3, 1, 2, 4, 5, 7, 5, 4, 2],
    bassPattern: [0, 4, 2, 0],
  },
  {
    id: 'goldberg',
    numeral: 'V',
    title: 'Aria da Capo · 哥德堡咏叹',
    subtitle: 'Bach 下行圣咏 × 1:2:4 自相似比例卡农',
    bpm: 54,
    baseHz: 130.8128, // C3
    triadIndices: [0, 2, 4],
    scaleRatios: [
      [1, 1],
      [9, 8],
      [5, 4],
      [4, 3],
      [3, 2],
      [5, 3],
      [15, 8],
      [2, 1],
      [9, 4],
    ],
    pattern: [4, 6, 7, 5, 4, 2, 1, 0, 2, 4, 5, 3, 2, 1, 2, 0],
    bassPattern: [0, 6, 5, 4, 3, 2, 1, 0],
  },
  {
    id: 'pavane',
    numeral: 'VI',
    title: 'Canon Fractalis · 巴别无尽赋格',
    subtitle: 'Stern–Brocot × Fibonacci 非周期自相似赋格',
    bpm: 60,
    baseHz: 146.8324,
    triadIndices: [0, 2, 4],
    scaleRatios: [
      [1, 1],
      [9, 8],
      [6, 5],
      [4, 3],
      [3, 2],
      [8, 5],
      [9, 5],
      [2, 1],
    ],
    pattern: [0, 4, 3, 2, 1, 2, 4, 5, 4, 3, 2, 0],
    bassPattern: [0, 4, 2, 3],
  },
];

export interface ChamberTelemetry {
  playing: boolean;
  movementIndex: number;
  volume: number;
  tuning: TuningReference;
  fractalDim: FractalTimbreDim;
  canonMode: boolean;
  activeRatioLabel: string;
  sternPath: string;
  eulerGradus: number;
  sturmianBit: 0 | 1;
  thueMorseBit: 0 | 1;
  activeHz: number;
  attackId: number;
  stepIndex: number;
  energy: number;
}

export const PRELUDE_STEP_MS = 620;
const STIFFNESS_B = 0.00018; // Fletcher stiff-string dispersion coefficient

// Also sampled by the six stellar populations in the home illustration.
export function partialWeights(dim: FractalTimbreDim) {
  const weights = Array.from({ length: 6 }, (_, i) =>
    Math.pow(i + 1, -(5 - 2 * dim) / 2) * Math.exp(-.26 * i)
  );
  const sum = weights.reduce((a,b) => a + b, 0);
  return weights.map(w => w / sum);
}

class ChamberAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private sturmianCursor = 2;

  private state: ChamberTelemetry = {
    playing: false,
    movementIndex: 1, // Spiegel im Spiegel default
    volume: 0.72,
    tuning: '432hz',
    fractalDim: 1.38,
    canonMode: true,
    activeRatioLabel: '3:2',
    sternPath: 'RL',
    eulerGradus: 4,
    sturmianBit: 1,
    thueMorseBit: 0,
    activeHz: 216.2,
    attackId: 0,
    stepIndex: 0,
    energy: 0,
  };

  private listeners = new Set<(s: ChamberTelemetry) => void>();
  private fftBins = new Uint8Array(32);

  getState(): ChamberTelemetry {
    return this.state;
  }

  subscribe(cb: (s: ChamberTelemetry) => void) {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private emit() {
    this.listeners.forEach((cb) => cb({ ...this.state }));
  }

  private tuningMultiplier(): number {
    return this.state.tuning === '432hz' ? 432 / 440 : 1;
  }

  private ensureGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;

      const master = ctx.createGain();
      master.gain.value = this.state.volume * 0.44;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.84;

      // 1/f Pink-Spectrum Early-Reflection + Cathedral Diffuse Impulse Response
      const sr = ctx.sampleRate;
      const irLen = Math.floor(sr * 2.75);
      const ir = ctx.createBuffer(2, irLen, sr);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < irLen; i++) {
          const white = Math.random() * 2 - 1;
          // 3-pole 1/f pinking filter (eliminates harsh high-frequency white hiss)
          b0 = 0.99765 * b0 + white * 0.099046;
          b1 = 0.963 * b1 + white * 0.2965164;
          b2 = 0.57 * b2 + white * 1.0526913;
          const pink = (b0 + b1 + b2 + white * 0.1848) * 0.16;
          const env = Math.pow(1 - i / irLen, 3.25);
          data[i] = pink * env;
        }
      }
      const convolver = ctx.createConvolver();
      convolver.buffer = ir;

      const wet = ctx.createGain();
      wet.gain.value = 0.38;
      const dry = ctx.createGain();
      dry.gain.value = 0.78;

      master.connect(dry);
      master.connect(convolver);
      convolver.connect(wet);
      dry.connect(comp);
      wet.connect(comp);
      comp.connect(analyser);
      analyser.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.analyser = analyser;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Fletcher Stiff-String + Weierstrass–Mandelbrot Fractal Overtone Synthesis:
   *   f_k = k * f_0 * sqrt(1 + B * k²)
   *   a_k(D) = k^{-(5 - 2D)/2} * exp(-0.26 * (k - 1))
   */
  private triggerFeltNote(freq: number, duration = 2.6, amp = 0.21, pan = 0) {
    const ctx = this.ensureGraph();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(amp, now + 0.02);
    noteGain.gain.exponentialRampToValueAtTime(amp * 0.29, now + duration * 0.36);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(Math.max(-0.72, Math.min(0.72, pan)), now);
    noteGain.connect(panner);
    panner.connect(this.masterGain);

    const rawWeights = partialWeights(this.state.fractalDim);

    for (let k = 1; k <= 6; k++) {
      const stiffFactor = Math.sqrt(1 + STIFFNESS_B * k * k);
      const fk = freq * k * stiffFactor;
      if (fk > 5400) continue;

      const osc = ctx.createOscillator();
      const pg = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fk, now);
      pg.gain.setValueAtTime(rawWeights[k - 1], now);
      // Higher partials decay faster in real felt-hammer strings
      const partialDecay = Math.max(0.28, duration / (1 + 0.32 * (k - 1)));
      pg.gain.exponentialRampToValueAtTime(0.0001, now + partialDecay);

      osc.connect(pg);
      pg.connect(noteGain);
      osc.start(now);
      osc.stop(now + partialDecay + 0.05);
    }
  }

  /**
   * Rauno-style whisper-quiet tactile wooden vernier tick when scrubbing dials.
   * Only fires if AudioContext is already running or triggered by direct dial drag.
   */
  playVernierDetent(normValue: number) {
    const ctx = this.ensureGraph();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const ratios: [number, number][] = [
      [1, 1],
      [9, 8],
      [5, 4],
      [4, 3],
      [3, 2],
      [5, 3],
      [15, 8],
      [2, 1],
    ];
    const idx = Math.min(ratios.length - 1, Math.max(0, Math.floor(normValue * ratios.length)));
    const [p, q] = ratios[idx];
    const f = 392 * this.tuningMultiplier() * (p / q);

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.036, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  private updateHarmonicTelemetry(p: number, q: number, freq: number, energy: number) {
    this.state = {
      ...this.state,
      attackId: this.state.attackId + 1,
      activeRatioLabel: `${p}:${q}`,
      sternPath: sternBrocotPath(p, q, 8),
      eulerGradus: eulerGradusSuavitatis(p, q),
      activeHz: Math.round(freq * 10) / 10,
      energy,
    };
    this.emit();
  }

  playSingleDegree(p: number, q: number, baseHz = 261.63) {
    const ctx = this.ensureGraph();
    if (!ctx) return;
    const f = baseHz * this.tuningMultiplier() * (p / q);
    this.triggerFeltNote(f, 2.1, 0.2, (p / q - 1.4) * 0.4);
    this.updateHarmonicTelemetry(p, q, f, 0.72);
  }

  playIntervalChime(p: number, q: number, baseHz = 220) {
    const ctx = this.ensureGraph();
    if (!ctx) return;
    const scale = this.tuningMultiplier();
    const f1 = baseHz * scale;
    const f2 = f1 * (p / q);
    this.triggerFeltNote(f1, 2.2, 0.15, -0.25);
    window.setTimeout(() => this.triggerFeltNote(f2, 2.4, 0.16, 0.25), 55);
    this.updateHarmonicTelemetry(p, q, f2, 0.84);
  }

  playPreludeSequence(ratios: [number, number][], onStep?: (idx: number) => void, baseHz = 261.63): () => void {
    this.ensureGraph();
    const timers: number[] = [];
    ratios.forEach(([p, q], idx) => {
      const id = window.setTimeout(() => {
        onStep?.(idx);
        this.playSingleDegree(p, q, baseHz);
      }, idx * PRELUDE_STEP_MS);
      timers.push(id);
    });
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }

  setVolume(val: number) {
    const clamped = Math.max(0, Math.min(1, val));
    this.state = { ...this.state, volume: clamped };
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(clamped * 0.44, this.ctx.currentTime, 0.05);
    }
    this.emit();
  }

  setTuning(tuning: TuningReference) {
    this.state = { ...this.state, tuning };
    this.emit();
  }

  setFractalDim(fractalDim: FractalTimbreDim) {
    this.state = { ...this.state, fractalDim };
    this.emit();
  }

  setCanonMode(canonMode: boolean) {
    this.state = { ...this.state, canonMode };
    this.emit();
  }

  selectMovement(index: number, autoplay = this.state.playing) {
    const norm =
      ((index % CHAMBER_MOVEMENTS.length) + CHAMBER_MOVEMENTS.length) % CHAMBER_MOVEMENTS.length;
    this.state = { ...this.state, movementIndex: norm };
    this.step = 0;
    this.sturmianCursor = 2;
    if (autoplay) {
      this.state = { ...this.state, playing: true };
      this.stopTimer();
      this.startTimer();
    } else {
      this.emit();
    }
  }

  toggleMovementById(id: string) {
    const idx = CHAMBER_MOVEMENTS.findIndex((m) => m.id === id);
    if (idx < 0) return;
    if (this.state.movementIndex === idx && this.state.playing) {
      this.pause();
    } else {
      this.selectMovement(idx, true);
    }
  }

  togglePlay() {
    if (this.state.playing) {
      this.pause();
    } else {
      this.play();
    }
  }

  play() {
    this.ensureGraph();
    this.state = { ...this.state, playing: true };
    this.stopTimer();
    this.startTimer();
    this.emit();
  }

  pause() {
    this.stopTimer();
    this.state = { ...this.state, playing: false, energy: 0 };
    this.emit();
  }

  private stopTimer() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  private startTimer() {
    const mv = CHAMBER_MOVEMENTS[this.state.movementIndex] ?? CHAMBER_MOVEMENTS[0];
    const intervalMs = Math.round((60 / mv.bpm) * 1000);

    const tickNote = () => {
      const activeMv = CHAMBER_MOVEMENTS[this.state.movementIndex] ?? CHAMBER_MOVEMENTS[0];
      const fBit = fibonacciSturmianBit(this.step);
      const tmBit = thueMorseBit(Math.floor(this.step / 2));

      // Voice 1 (Melodic τ⁰): Blends movement motif with non-repeating Fibonacci Sturmian walk
      let patIdx = activeMv.pattern[this.step % activeMv.pattern.length];
      if (this.state.canonMode) {
        const delta = fBit === 1 ? 1 : tmBit === 1 ? -1 : 2;
        this.sturmianCursor =
          (((this.sturmianCursor + delta) % activeMv.scaleRatios.length) +
            activeMv.scaleRatios.length) %
          activeMv.scaleRatios.length;
        patIdx = this.step % 3 === 0 ? patIdx : this.sturmianCursor;
      }

      const [p, q] = activeMv.scaleRatios[patIdx] ?? [1, 1];
      const scale = this.tuningMultiplier();
      const freq = activeMv.baseHz * scale * 2 * (p / q);
      const pan = Math.sin(this.step * 0.618) * 0.36;
      this.triggerFeltNote(freq, 2.7, 0.19, pan);

      // Voice 2 (Tintinnabuli Triad Prolation τ¹, 2x slower): Thue–Morse selects pure triad node
      if (this.state.canonMode && this.step % 2 === 1) {
        const triadSlot = (tmBit + fBit) % activeMv.triadIndices.length;
        const tIdx = activeMv.triadIndices[triadSlot] ?? 0;
        const [tp, tq] = activeMv.scaleRatios[tIdx] ?? [3, 2];
        this.triggerFeltNote(activeMv.baseHz * scale * 2 * (tp / tq), 3.1, 0.11, -pan * 0.7);
      }

      // Voice 3 (Stern–Brocot Cantus Firmus Prolation τ², 4x slower)
      if (this.step % 4 === 0) {
        const bassStep = Math.floor(this.step / 4);
        const bassIdx =
          activeMv.bassPattern[
            (bassStep + (this.state.canonMode ? thueMorseBit(bassStep) : 0)) %
              activeMv.bassPattern.length
          ];
        const [bp, bq] = activeMv.scaleRatios[bassIdx] ?? [1, 1];
        this.triggerFeltNote(activeMv.baseHz * scale * (bp / bq), 3.9, 0.15, -0.14);
      }

      this.state = {
        ...this.state,
        activeRatioLabel: `${p}:${q}`,
        sternPath: sternBrocotPath(p, q, 8),
        eulerGradus: eulerGradusSuavitatis(p, q),
        sturmianBit: fBit,
        thueMorseBit: tmBit,
        activeHz: Math.round(freq * 10) / 10,
        attackId: this.state.attackId + 1,
        stepIndex: this.step,
        energy: 0.8,
      };
      this.step += 1;
      this.emit();
    };

    tickNote();
    this.timer = window.setInterval(tickNote, intervalMs);
  }

  sampleFftBins(): number[] {
    if (!this.analyser || !this.state.playing) {
      return Array.from({ length: 24 }, () => 0);
    }
    this.analyser.getByteFrequencyData(this.fftBins);
    const out: number[] = [];
    for (let i = 0; i < 24; i++) {
      out.push((this.fftBins[i] ?? 0) / 255);
    }
    return out;
  }
}

export const chamberEngine = new ChamberAudioEngine();
