import { octave } from '../../features/audio/octave';
import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { BookItem } from '../../types/blog';
import { chamberEngine } from '../../features/audio/chamberEngine';
import {
  panoramicHilbert512,
  sternBrocotPath,
  weierstrassMandelbrot,
} from '../../features/math/fractalHarmonics';

const SCALE_RATIOS = octave.map(({p, q}) => [p, q]);

interface BabelSpineOrganProps {
  books: BookItem[];
}

/**
 * Cathedral-Grade Dual-Manifold Fractal Library of Babel Installation:
 *   1. Weierstrass–Mandelbrot Spectral Organ + Acoustic Resonance Vault Arches + Nocturnal Reflection
 *   2. Panoramic Hilbert H_5 (32×16 = 512) Multi-Scale Quadrant Space-Filling Manifold
 */
export function BabelSpineOrgan({ books }: BabelSpineOrganProps) {
  const navigate = useNavigate();
  const [manifold, setManifold] = useState<'weierstrass' | 'hilbert'>('weierstrass');
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);
  const [soundGlissando, setSoundGlissando] = useState<boolean>(false);
  const lastSoundTs = useRef<number>(0);
  const lastPlayedIdx = useRef<number>(-1);

  const ordered = useMemo(() => {
    return [...books].sort((a, b) => {
      const ca = (a.category ?? '其他').split('-')[0];
      const cb = (b.category ?? '其他').split('-')[0];
      if (ca !== cb) return ca.localeCompare(cb, 'zh-CN');
      return (b.noteCount ?? 0) - (a.noteCount ?? 0) || b.progress - a.progress;
    });
  }, [books]);

  const spineMetrics = useMemo(() => {
    const n = Math.max(1, ordered.length);
    const bayDividers: { idx: number; label: string; count: number }[] = [];
    let prevCat = '';
    let catStart = 0;

    const items = ordered.map((bk, idx) => {
      const rootCat = (bk.category ?? '其他').split('-')[0];
      if (rootCat !== prevCat) {
        if (idx > 0) {
          bayDividers.push({ idx: catStart, label: prevCat, count: idx - catStart });
        }
        prevCat = rootCat;
        catStart = idx;
      }

      const u = idx / n;
      const wVal = weierstrassMandelbrot(u * 6.5, 1.38, 1.6180339887, 8, 3.14159);
      const notes = bk.noteCount ?? 0;
      const empiricalBoost =
        Math.log1p(notes) * 8.8 + (bk.progress / 100) * 13 + (bk.localReview ? 15 : 0);
      const height = Math.max(15, Math.min(72, 26 + wVal * 13.5 + empiricalBoost));
      const hilbert = panoramicHilbert512(idx);

      return { bk, idx, rootCat, wVal, height, hilbert };
    });
    if (prevCat) {
      bayDividers.push({ idx: catStart, label: prevCat, count: n - catStart });
    }

    // Build Acoustic Resonance Vault Arches linking top annotated/reviewed volumes
    const landmarks = items
      .filter((it) => it.bk.localReview || (it.bk.noteCount ?? 0) >= 18)
      .slice(0, 18);
    const resonanceArcs: string[] = [];
    for (let i = 0; i + 1 < landmarks.length; i++) {
      const a = landmarks[i];
      const b = landmarks[i + 1];
      const x1 = a.idx * 2.4 + 0.85;
      const y1 = 96 - a.height;
      const x2 = b.idx * 2.4 + 0.85;
      const y2 = 96 - b.height;
      const span = Math.abs(x2 - x1);
      const peakY = Math.max(4, Math.min(y1, y2) - Math.min(34, span * 0.14));
      resonanceArcs.push(
        `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${((x1 + x2) * 0.5).toFixed(1)} ${peakY.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`
      );
    }

    const hilbertPoints: string[] = [];
    for (let i = 0; i < 512; i++) {
      const pt = panoramicHilbert512(i);
      hilbertPoints.push(`${(pt.x * 960).toFixed(1)},${(pt.y * 122).toFixed(1)}`);
    }

    return {
      items,
      bayDividers: bayDividers.filter((b) => b.count >= 16),
      resonanceArcs,
      hilbertPolyline: hilbertPoints.join(' '),
    };
  }, [ordered]);

  const activeEntry = spineMetrics.items[hoveredIdx] ?? spineMetrics.items[0];
  const activeBook = activeEntry?.bk;

  const triggerHoverAt = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(ordered.length - 1, idx));
    setHoveredIdx(safeIdx);
    if (!soundGlissando || safeIdx === lastPlayedIdx.current) return;
    const now = performance.now();
    if (now - lastSoundTs.current < 96) return;
    lastSoundTs.current = now;
    lastPlayedIdx.current = safeIdx;

    const bk = ordered[safeIdx];
    const deg = SCALE_RATIOS[safeIdx % SCALE_RATIOS.length];
    const octaveShift = bk && (bk.localReview || (bk.noteCount ?? 0) > 10) ? 329.63 : 246.94;
    chamberEngine.playSingleDegree(deg[0], deg[1], octaveShift);
  };

  const activeDeg = SCALE_RATIOS[hoveredIdx % SCALE_RATIOS.length];
  const activeSbPath = sternBrocotPath(activeDeg[0], activeDeg[1], 6);

  return (
    <section
      className="moonlit-panel babel-organ"
      style={{
        padding: '16px 18px 16px',
        marginBottom: 24,
        border: '1px solid var(--line-strong)',
        background: 'var(--bg-2)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          <span className="eyebrow" style={{ marginBottom: 0 }}>巴别书库</span>
          <span className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-3)' }}>
            {manifold === 'weierstrass'
              ? `沿书脊移动，浏览 ${ordered.length} 册藏书`
              : `沿希尔伯特曲线浏览 ${ordered.length} 册藏书`}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className={`header-tool-btn ${manifold === 'weierstrass' ? 'active' : ''}`}
            onClick={() => setManifold('weierstrass')}
          >
            管风琴
          </button>
          <button
            type="button"
            className={`header-tool-btn ${manifold === 'hilbert' ? 'active' : ''}`}
            onClick={() => setManifold('hilbert')}
          >
            希尔伯特
          </button>
          <button
            type="button"
            aria-pressed={soundGlissando} className={`header-tool-btn ${soundGlissando ? 'active' : ''}`}
            onClick={() => setSoundGlissando((v) => !v)}
          >
            {soundGlissando ? '声音开' : '声音关'}
          </button>
        </div>
      </div>

      {/* Locked 122px Stage Height Across Both Fractal Manifolds (Zero Jump!) */}
      {manifold === 'weierstrass' ? (
        <svg
          key={manifold} className="babel-organ-canvas"
          viewBox={`0 0 ${ordered.length * 2.4} 118`}
          preserveAspectRatio="none"
          style={{ width: '100%', height: 122, display: 'block', cursor: 'pointer', marginBottom: 12 }}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const rel = (e.clientX - rect.left) / Math.max(1, rect.width);
            triggerHoverAt(Math.floor(rel * ordered.length));
          }}
          onClick={() => {
            if (activeBook) navigate(`/book/${activeBook.bookId}`);
          }}
        >
          {/* Architectural Discipline Bay Dividers */}
          {spineMetrics.bayDividers.map((bay) => (
            <g key={bay.idx}>
              <line
                x1={bay.idx * 2.4}
                x2={bay.idx * 2.4}
                y1={6}
                y2={114}
                stroke="var(--line-strong)"
                strokeWidth={0.65}
                strokeDasharray="2 3"
              />
            </g>
          ))}

          {/* Acoustic Resonance Parabolic Arches Connecting Landmark Classics */}
          {spineMetrics.resonanceArcs.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={i % 2 === 0 ? 'var(--ochre)' : 'var(--accent-light)'}
              strokeOpacity={0.34}
              strokeWidth={0.75}
            />
          ))}

          <line x1={0} x2={ordered.length * 2.4} y1={96} y2={96} stroke="var(--ochre)" strokeOpacity={0.48} strokeWidth={0.9} />

          {spineMetrics.items.map(({ bk, idx, height }) => {
            const notes = bk.noteCount ?? 0;
            const x = idx * 2.4;
            const y = 96 - height;
            const isHover = idx === hoveredIdx;
            const fill = isHover
              ? 'var(--ink)'
              : bk.localReview || notes > 8
                ? 'var(--ochre)'
                : bk.status === 'reading'
                  ? 'var(--signal)'
                  : bk.status === 'finished'
                    ? 'var(--accent-light)'
                    : 'var(--ink-3)';
            const opacity = isHover ? 1 : bk.status === 'wishlist' ? 0.36 : 0.84;

            return (
              <g key={bk.bookId}>
                <rect
                  x={x}
                  y={y}
                  width={1.74}
                  height={height}
                  fill={fill}
                  fillOpacity={opacity}
                />
                {/* Giverny Nocturnal Water Reflection Below Horizon y=96 */}
                <rect
                  x={x}
                  y={97}
                  width={1.74}
                  height={Math.min(19, height * 0.28)}
                  fill={fill}
                  fillOpacity={opacity * 0.18}
                />
              </g>
            );
          })}

          {/* Precision Vernier Cursor Needle + Active Crest Jewel */}
          <line
            x1={hoveredIdx * 2.4 + 0.87}
            x2={hoveredIdx * 2.4 + 0.87}
            y1={2}
            y2={116}
            stroke="var(--signal)"
            strokeWidth={0.95}
          />
        </svg>
      ) : (
        <svg
          key={manifold} className="babel-organ-canvas"
          viewBox="0 0 960 122" preserveAspectRatio="none"
          style={{
            width: '100%',
            height: 122,
            display: 'block',
            cursor: 'pointer',
            marginBottom: 12,
            background: 'var(--bg)',
            border: '1px solid var(--line)',
          }}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const nx = Math.max(0, Math.min(31, Math.floor(((e.clientX - rect.left) / Math.max(1, rect.width)) * 32)));
            const ny = Math.max(0, Math.min(15, Math.floor(((e.clientY - rect.top) / Math.max(1, rect.height)) * 16)));
            const found = spineMetrics.items.find(
              (it) => it.hilbert.gx === nx && it.hilbert.gy === ny
            );
            if (found) triggerHoverAt(found.idx);
          }}
          onClick={() => {
            if (activeBook) navigate(`/book/${activeBook.bookId}`);
          }}
        >
          {/* Multi-Scale Dyadic Quadrant Subdivisions (16×16 & 8×8) */}
          {[1, 2, 3].map((q) => (
            <line
              key={`vx-${q}`}
              x1={q * 240}
              x2={q * 240}
              y1={0}
              y2={122}
              stroke="var(--line-strong)"
              strokeWidth={q === 2 ? 0.85 : 0.45}
              strokeDasharray={q === 2 ? undefined : '2 3'}
            />
          ))}
          <line x1={0} x2={960} y1={61} y2={61} stroke="var(--line)" strokeWidth={0.45} strokeDasharray="2 3" />

          {/* Continuous Unbroken Single-Stroke Hilbert Space-Filling Thread */}
          <polyline
            points={spineMetrics.hilbertPolyline}
            fill="none"
            stroke="var(--ochre)"
            strokeOpacity={0.34}
            strokeWidth={1.1}
            strokeLinejoin="round"
          />

          {spineMetrics.items.map(({ bk, idx, hilbert }) => {
            const cx = hilbert.x * 960;
            const cy = hilbert.y * 122;
            const notes = bk.noteCount ?? 0;
            const isHover = idx === hoveredIdx;
            const fill = isHover
              ? 'var(--ink)'
              : bk.localReview || notes > 8
                ? 'var(--ochre)'
                : bk.status === 'reading'
                  ? 'var(--signal)'
                  : bk.status === 'finished'
                    ? 'var(--accent-light)'
                    : 'var(--ink-3)';
            const r = isHover ? 4.6 : bk.localReview || notes > 8 ? 2.85 : 2.0;
            return (
              <g key={bk.bookId}>
                {(bk.localReview || notes > 25) && !isHover && (
                  <circle cx={cx} cy={cy} r={4.8} fill="none" stroke="var(--ochre)" strokeOpacity={0.35} strokeWidth={0.6} />
                )}
                {isHover && (
                  <circle cx={cx} cy={cy} r={8} fill="none" stroke="var(--signal)" strokeWidth={1.0} />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={fill}
                  fillOpacity={isHover ? 1 : bk.status === 'wishlist' ? 0.42 : 0.92}
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Fixed-Height Live Monograph & Fractal Telemetry Strip (62px — Zero Jump!) */}
      {activeBook && activeEntry && (
        <div
          className="babel-organ-preview" tabIndex={0} role="link"
          onKeyDown={e => { if (e.key === 'Enter') navigate(`/book/${activeBook.bookId}`); }}
          onClick={() => navigate(`/book/${activeBook.bookId}`)}
          style={{
            height: 62,
            borderTop: '1px solid var(--line)',
            paddingTop: 8,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            cursor: 'pointer',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
            {activeBook.cover && (
              <div className="book-object-cover" style={{ width: 36, height: 50, flexShrink: 0 }}>
                <img
                  src={activeBook.cover}
                  alt={activeBook.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
            )}
            <div style={{ minWidth: 0 }}>
              <div className="mono-num" style={{ fontSize: 10.5, color: 'var(--ochre)', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                № {String(hoveredIdx + 1).padStart(3, '0')}/{ordered.length} · {activeDeg[0]}:{activeDeg[1]} SB({activeSbPath}) · W={activeEntry.wVal.toFixed(2)} · Hilbert({activeEntry.hilbert.gx},{activeEntry.hilbert.gy}) · {activeBook.category ?? '典藏'}
                {(activeBook.noteCount ?? 0) > 0 ? ` · ${activeBook.noteCount} 条划线` : ''}
              </div>
              <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                《{activeBook.title}》 <span style={{ fontSize: 13, color: 'var(--ink-2)' }}>— {activeBook.author}</span>
              </div>
            </div>
          </div>

          <span className="ghost-link" style={{ fontSize: 12.5, flexShrink: 0 }}>
            翻阅 →
          </span>
        </div>
      )}
    </section>
  );
}
