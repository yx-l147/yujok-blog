import { octave } from '../../features/audio/octave';
import { useEffect, useRef, useState } from 'react';
import {
  CHAMBER_MOVEMENTS,
  chamberEngine,
  type ChamberTelemetry,
  type FractalTimbreDim,
} from '../../features/audio/chamberEngine';

const SPECTRUM_GLYPHS = ' .:-=+*#@';

const CLAVICHORD_KEYS = octave.map(({ p, q, index, label }) => ({
  p, q, ratio: label, note: ['C', 'D', 'E', 'F', 'G', 'A', 'B', "c'"][index],
}));

const TIMBRE_DIMS: { dim: FractalTimbreDim; label: string }[] = [
  { dim: 1.22, label: '丝绒 D=1.22' },
  { dim: 1.38, label: '黄金 D=1.38' },
  { dim: 1.58, label: '晶莹 D=1.58' },
];

export function MusicPlayer({navSound, toggleNavSound}: {navSound: boolean; toggleNavSound: () => void}) {
  const dock = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [telemetry, setTelemetry] = useState<ChamberTelemetry>(() => chamberEngine.getState());
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scoreNotesRef = useRef<{ x: number; staffRow: number; voice: 0 | 1 | 2 }[]>([]);
  const lastStepRef = useRef<number>(-1);

  useEffect(() => chamberEngine.subscribe(setTelemetry), []);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!dock.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);

  useEffect(() => {
    if (!telemetry.playing) return;
    if (telemetry.stepIndex !== lastStepRef.current) {
      lastStepRef.current = telemetry.stepIndex;
      const [p, q] = telemetry.activeRatioLabel.split(':').map(Number);
      const val = (p || 1) / (q || 1);
      const staffRow = Math.max(0, Math.min(4, 4 - Math.round((val - 1) * 3)));
      scoreNotesRef.current.push({ x: 318, staffRow, voice: 0 });
      if (telemetry.canonMode && telemetry.stepIndex % 2 === 1) {
        scoreNotesRef.current.push({
          x: 318,
          staffRow: Math.min(4, staffRow + 1),
          voice: 1,
        });
      }
      if (telemetry.stepIndex % 4 === 0) {
        scoreNotesRef.current.push({ x: 318, staffRow: 4, voice: 2 });
      }
      while (scoreNotesRef.current.length > 36) scoreNotesRef.current.shift();
    }
  }, [telemetry.stepIndex, telemetry.playing, telemetry.activeRatioLabel, telemetry.canonMode]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 330;
    const h = 78;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;


    const render = () => {

      const isDay = document.documentElement.dataset.theme === 'day';
      ctx.clearRect(0, 0, w, h);

      // Top 36px: 3-Voice Self-Similar Mensuration Canon Stave (1 : 2 : 4 Prolation)
      for (let line = 0; line < 5; line++) {
        const y = 7 + line * 6;
        ctx.beginPath();
        ctx.moveTo(8, y);
        ctx.lineTo(w - 8, y);
        ctx.strokeStyle = isDay ? 'rgba(135,100,55,0.2)' : 'rgba(212,184,134,0.2)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }

      const notes = scoreNotesRef.current;
      for (let i = notes.length - 1; i >= 0; i--) {
        const nt = notes[i];
        if (telemetry.playing) nt.x -= 0.72;
        if (nt.x < 10) {
          notes.splice(i, 1);
          continue;
        }
        const ny = 7 + nt.staffRow * 6;
        const color =
          nt.voice === 0
            ? isDay
              ? '#1b7f55'
              : '#72cfa5'
            : nt.voice === 1
              ? isDay
                ? '#2943cf'
                : '#9bb2ff'
              : isDay
                ? '#876437'
                : '#d4b886';
        ctx.beginPath();
        ctx.arc(nt.x, ny, nt.voice === 2 ? 2.6 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(nt.x + 2, ny);
        ctx.lineTo(nt.x + 2, ny - (nt.voice === 2 ? -7 : 8));
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }

      // Bottom 38px: Live FFT ASCII Matrix
      const bins = chamberEngine.sampleFftBins();
      const cols = bins.length;
      const cw = w / cols;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let c = 0; c < cols; c++) {
        const raw = bins[c] ?? 0;
        const bars = Math.round(raw * 3);
        for (let r = 0; r < 3; r++) {
          if (2 - r >= bars) continue;
          const gi = Math.min(
            SPECTRUM_GLYPHS.length - 1,
            Math.max(1, Math.floor(raw * (SPECTRUM_GLYPHS.length - 1)))
          );
          ctx.fillStyle =
            r === 0 && raw > 0.52
              ? isDay
                ? '#1b7f55'
                : '#72cfa5'
              : r === 1
                ? isDay
                  ? '#2943cf'
                  : '#9bb2ff'
                : isDay
                  ? '#876437'
                  : '#d4b886';
          ctx.fillText(SPECTRUM_GLYPHS[gi], (c + 0.5) * cw, 47 + r * 10);
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [open, telemetry.playing, telemetry.fractalDim]);

  const activeMv = CHAMBER_MOVEMENTS[telemetry.movementIndex] ?? CHAMBER_MOVEMENTS[0];

  return (
    <div ref={dock} className="chamber-dock" onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); dock.current?.querySelector<HTMLButtonElement>('[aria-expanded]')?.focus(); } }}>
      <div className="chamber-strip">
        <button type="button" onClick={() => chamberEngine.togglePlay()} aria-label={telemetry.playing ? '暂停室内乐' : '播放室内乐'}>
          <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={telemetry.playing ? 'M3 2h3v12H3zM10 2h3v12h-3z' : 'M4 2v12l10-6z'} />
          </svg>
        </button>
        <button type="button" aria-label="室内乐控制台" aria-expanded={open} onClick={() => setOpen(o => !o)}>
          <span>室内乐</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M9 17V5l11-2v12M9 8l11-2" />
            <ellipse cx="6" cy="18" rx="3" ry="2.5" /><ellipse cx="17" cy="16" rx="3" ry="2.5" />
          </svg>
        </button>
      </div>
      {open && (
        <div
          className="moonlit-panel chamber-console"
          style={{
            width: 'min(374px, 93vw)',
            marginBottom: 8,
            border: '1px solid var(--line-strong)',
            background: 'var(--bg-2)',
            boxShadow: 'var(--shadow)',
            borderRadius: 2,
            padding: '15px 17px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <button type="button" className="header-tool-btn" aria-label="导航音效" aria-pressed={navSound} onClick={toggleNavSound}>
              导航音效{navSound ? '开' : '关'}
            </button>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
              <button
                type="button"
                className={`header-tool-btn ${telemetry.canonMode ? 'active' : ''}`}
                style={{ fontSize: 10, whiteSpace: 'nowrap' }}
                onClick={() => chamberEngine.setCanonMode(!telemetry.canonMode)}
                title="切换 Sturmian × Thue–Morse 三声部自相似赋格"
              >
                {telemetry.canonMode ? '赋格 1:2:4' : '单声部'}
              </button>
              <button
                type="button"
                className="header-tool-btn"
                style={{ fontSize: 10, color: 'var(--ochre)', whiteSpace: 'nowrap' }}
                onClick={() => chamberEngine.setTuning(telemetry.tuning === '432hz' ? '440hz' : '432hz')}
                title="切换律制基准音高（432Hz 哲思基准 vs 440Hz 音乐会标准）"
              >
                {telemetry.tuning === '432hz' ? '432Hz' : '440Hz'}
              </button>
              <button
                type="button"
                className="header-tool-btn"
                style={{ fontSize: 10, whiteSpace: 'nowrap' }}
                onClick={() => setOpen(false)}
              >
                收起 ▾
              </button>
            </div>
          </div>

          <div style={{ marginBottom: 8 }}>
            <div className="serif-h3 movement-title" style={{ fontSize: 16, marginBottom: 2 }}>{activeMv.title}</div>
            <div className="mono-num" style={{ fontSize: 10, color: 'var(--ink-2)', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <span>{telemetry.activeRatioLabel} · SB({telemetry.sternPath}) · Euler G={telemetry.eulerGradus}</span>
              <span>{telemetry.activeHz} Hz</span>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            style={{
              width: '100%',
              height: 78,
              display: 'block',
              border: '1px solid var(--line)',
              background: 'var(--bg)',
              marginBottom: 8,
            }}
          />

          {/* Weierstrass Spectral Dimension Selector */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginBottom: 9 }}>
            {TIMBRE_DIMS.map((td) => {
              const active = telemetry.fractalDim === td.dim;
              return (
                <button
                  key={td.dim}
                  type="button"
                  className="mono-num"
                  onClick={() => chamberEngine.setFractalDim(td.dim)}
                  style={{
                    padding: '4px 0',
                    fontSize: 9.5,
                    border: `1px solid ${active ? 'var(--ochre)' : 'var(--line)'}`,
                    background: active ? 'var(--ochre-soft)' : 'var(--bg)',
                    color: active ? 'var(--ochre)' : 'var(--ink-2)',
                  }}
                  title="调节 Weierstrass–Mandelbrot 泛音频谱分形维数 D"
                >
                  {td.label}
                </button>
              );
            })}
          </div>

          {/* Interactive 8-Key Felt-Hammer Clavichord Keyboard */}
          <div style={{ marginBottom: 10 }}>
            <div className="mono-num" style={{ fontSize: 9.5, color: 'var(--ink-3)', marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
              <span>CLAVICHORD · 刚性弦纯律键盘</span>
              <span>F={telemetry.sturmianBit} · TM={telemetry.thueMorseBit}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 3 }}>
              {CLAVICHORD_KEYS.map((k) => {
                const isActive = pressedKey === k.note;
                return (
                  <button
                    key={k.note}
                    type="button"
                    onClick={() => {
                      setPressedKey(k.note);
                      chamberEngine.playSingleDegree(k.p, k.q, 261.63);
                      window.setTimeout(() => setPressedKey(null), 320);
                    }}
                    style={{
                      padding: '6px 0 4px',
                      border: '1px solid var(--line-strong)',
                      background: isActive ? 'var(--ochre-soft)' : 'var(--bg)',
                      borderBottom: isActive ? '2px solid var(--ochre)' : '2px solid var(--line-strong)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 1,
                    }}
                    title={`${k.note} · ${k.ratio}`}
                  >
                    <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 13, color: 'var(--ink)' }}>
                      {k.note}
                    </span>
                    <span className="mono-num" style={{ fontSize: 8.5, color: 'var(--ochre)' }}>
                      {k.ratio}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="chip"
                onClick={() => chamberEngine.selectMovement(telemetry.movementIndex - 1, true)}
                title="上一乐章"
              >
                ⏮
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: '4px 14px' }}
                onClick={() => chamberEngine.togglePlay()}
              >
                {telemetry.playing ? '❚❚ 休止' : '▶ 演奏'}
              </button>
              <button
                type="button"
                className="chip"
                onClick={() => chamberEngine.selectMovement(telemetry.movementIndex + 1, true)}
                title="下一乐章"
              >
                ⏭
              </button>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5 }} className="mono-num">
              <span>VOL</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={telemetry.volume}
                onChange={(e) => chamberEngine.setVolume(Number(e.target.value))}
                style={{ width: 64, accentColor: 'var(--ochre)' }}
              />
            </label>
          </div>

          {/* 6 Classical & Fractal Movements Selection */}
          <div style={{ display: 'grid', gap: 3, maxHeight: 144, overflowY: 'auto' }}>
            {CHAMBER_MOVEMENTS.map((mv, i) => {
              const active = i === telemetry.movementIndex;
              return (
                <button
                  key={mv.id}
                  type="button"
                  onClick={() => chamberEngine.selectMovement(i, true)}
                  style={{
                    textAlign: 'left',
                    padding: '5px 8px',
                    border: `1px solid ${active ? 'var(--ochre)' : 'var(--line)'}`,
                    background: active ? 'var(--ochre-soft)' : 'var(--bg)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 11.5,
                  }}
                >
                  <span style={{ fontWeight: active ? 600 : 400, color: active ? 'var(--ochre)' : 'var(--ink)' }}>
                    {mv.numeral}. {mv.title}
                  </span>
                  <span className="mono-num" style={{ fontSize: 9.5 }}>♩={mv.bpm}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}


    </div>
  );
}
