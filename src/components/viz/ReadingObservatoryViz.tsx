import { useMemo, useState } from 'react';
import type { ReadingStats } from '../../types/blog';
import { computeHurstExponentRS } from '../../features/math/fractalHarmonics';

interface ReadingObservatoryVizProps {
  stats: ReadingStats;
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  onSelectAuthor: (author: string) => void;
}

const PETAL_COLORS = [
  'rgba(212, 184, 134, 0.42)', // ochre (文学)
  'rgba(114, 207, 165, 0.36)', // signal (心理)
  'rgba(155, 178, 255, 0.36)', // cobalt (哲学)
  'rgba(217, 127, 102, 0.34)', // terra (小说)
  'rgba(134, 176, 156, 0.34)', // sage (教育)
];

const PETAL_STROKES = ['#d4b886', '#72cfa5', '#9bb2ff', '#d97f66', '#86b09c'];

export function ReadingObservatoryViz({
  stats,
  activeCategory,
  onSelectCategory,
  onSelectAuthor,
}: ReadingObservatoryVizProps) {
  const [hoverCatIdx, setHoverCatIdx] = useState<number | null>(null);
  const [hoverDay, setHoverDay] = useState<{ date: string; seconds: number } | null>(null);

  const cats = useMemo(() => (stats.preferCategory ?? []).slice(0, 5), [stats.preferCategory]);
  const authors = useMemo(() => (stats.preferAuthor ?? []).slice(0, 5), [stats.preferAuthor]);
  const heatmap = useMemo(() => (stats.heatmap ?? []).slice(-301), [stats.heatmap]); // 43 cols x 7 rows = 301 days

  // Empirical R/S Hurst Exponent H & Time-Series Fractal Box Dimension D_T = 2 - H
  const hurstStats = useMemo(
    () => computeHurstExponentRS(heatmap.map((d) => d.seconds / 60)),
    [heatmap]
  );

  const maxSec = Math.max(1, ...cats.map((c) => c.time ?? c.readTime ?? 1));

  // Build Florence Nightingale Equal-Area Polar Rose sectors (r ∝ √time)
  const cx = 112;
  const cy = 112;
  const maxR = 92;
  const minInner = 24;

  const petals = useMemo(() => {
    const n = Math.max(1, cats.length);
    const slice = (Math.PI * 2) / n;
    return cats.map((c, idx) => {
      const sec = c.time ?? c.readTime ?? 0;
      const r = minInner + Math.sqrt(sec / maxSec) * (maxR - minInner);
      const a0 = idx * slice - Math.PI / 2 + 0.04;
      const a1 = (idx + 1) * slice - Math.PI / 2 - 0.04;
      const x1 = cx + minInner * Math.cos(a0);
      const y1 = cy + minInner * Math.sin(a0);
      const x2 = cx + r * Math.cos(a0);
      const y2 = cy + r * Math.sin(a0);
      const x3 = cx + r * Math.cos(a1);
      const y3 = cy + r * Math.sin(a1);
      const x4 = cx + minInner * Math.cos(a1);
      const y4 = cy + minInner * Math.sin(a1);
      const d = [
        `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
        `L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        `A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x3.toFixed(1)} ${y3.toFixed(1)}`,
        `L ${x4.toFixed(1)} ${y4.toFixed(1)}`,
        `A ${minInner} ${minInner} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)}`,
        'Z',
      ].join(' ');

      const midA = (a0 + a1) / 2;
      const labelR = Math.min(104, r + 11);
      const lx = cx + labelR * Math.cos(midA);
      const ly = cy + labelR * Math.sin(midA);
      const title = c.title ?? c.categoryName ?? '';

      return { d, title, hours: Math.round(sec / 3600), count: c.count ?? 0, lx, ly, idx };
    });
  }, [cats, maxSec]);

  // Smooth 7-day rolling average spline across the 301 days
  const splinePath = useMemo(() => {
    if (heatmap.length < 7) return '';
    const w = 520;
    const h = 34;
    const weeks = Math.ceil(heatmap.length / 7);
    const weeklyAvg: number[] = [];
    for (let wi = 0; wi < weeks; wi++) {
      let sum = 0;
      let cnt = 0;
      for (let d = 0; d < 7; d++) {
        const entry = heatmap[wi * 7 + d];
        if (entry) {
          sum += entry.seconds / 60;
          cnt++;
        }
      }
      weeklyAvg.push(cnt > 0 ? sum / cnt : 0);
    }
    const maxAvg = Math.max(20, ...weeklyAvg);
    const pts = weeklyAvg.map((v, i) => {
      const x = weeks <= 1 ? 0 : (i / (weeks - 1)) * w;
      const y = h - 3 - (v / maxAvg) * (h - 7);
      return [x, y] as [number, number];
    });
    return pts
      .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
      .join(' ');
  }, [heatmap]);

  const focusedPetal = hoverCatIdx !== null ? petals[hoverCatIdx] : petals[0];

  const weeks = useMemo(() => {
    const cols: { date: string; seconds: number }[][] = [];
    for (let i = 0; i < heatmap.length; i += 7) {
      cols.push(heatmap.slice(i, i + 7));
    }
    return cols;
  }, [heatmap]);

  return (
    <section
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(240px, 260px) minmax(0, 1fr)',
        gap: '24px 36px',
        alignItems: 'center',
        padding: '20px 0 24px',
        marginBottom: 24,
        borderBottom: '1px solid var(--line)',
      }}
      className="observatory-split observatory-shell"
    >
      {/* Left: Nightingale Polar Rose Domain Compass */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <svg viewBox="0 0 224 224" style={{ width: 212, height: 212, display: 'block', overflow: 'visible' }}>
          {[44, 68, 92].map((r) => (
            <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="var(--line)" strokeWidth={0.75} strokeDasharray="2 3" />
          ))}
          {petals.map((pt, i) => {
            const isHover = hoverCatIdx === i;
            const isActive = activeCategory !== 'all' && pt.title.startsWith(activeCategory);
            return (
              <g
                key={pt.title}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoverCatIdx(i)}
                onMouseLeave={() => setHoverCatIdx(null)}
                onClick={() => onSelectCategory(isActive ? 'all' : pt.title.slice(0, 2))}
              >
                <path
                  d={pt.d}
                  fill={PETAL_COLORS[i % PETAL_COLORS.length]}
                  fillOpacity={isHover || isActive ? 0.92 : 0.7}
                  stroke={PETAL_STROKES[i % PETAL_STROKES.length]}
                  strokeWidth={isHover || isActive ? 1.5 : 0.9}
                />
                <text
                  x={pt.lx}
                  y={pt.ly}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={isHover || isActive ? 'var(--ink)' : 'var(--ink-2)'}
                  fontSize={9.5}
                  fontFamily="var(--font-serif-cn)"
                >
                  {pt.title.slice(0, 4)}
                </text>
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r={minInner - 2} fill="var(--bg)" stroke="var(--line-strong)" strokeWidth={0.8} />
          {focusedPetal && (
            <>
              <text x={cx} y={cy - 3} textAnchor="middle" fill="var(--ochre)" fontSize={11} fontFamily="var(--font-mono)">
                {focusedPetal.hours}h
              </text>
              <text x={cx} y={cy + 9} textAnchor="middle" fill="var(--ink-3)" fontSize={8.5} fontFamily="var(--font-serif-cn)">
                {focusedPetal.title.slice(0, 4)}
              </text>
            </>
          )}
        </svg>
        <span className="mono-num" style={{ fontSize: 10, color: 'var(--ink-3)' }}>
          {stats.preferCategoryWord ?? '等面积极坐标玫瑰'} · r ∝ √t
        </span>
      </div>

      {/* Right: Top Authors Click-Filter + Hurst R/S Econometric Rhythm Analysis */}
      <div style={{ minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 18 }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
            <span className="eyebrow" style={{ fontSize: 13.5, marginBottom: 0 }}>钟爱作者（点击快速筛选藏书）</span>
            {stats.preferTimeWord && (
              <span className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-3)' }}>{stats.preferTimeWord}</span>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 18px' }}>
            {authors.map((a, i) => {
              const name = a.name ?? a.author ?? '';
              const shortKey = name.split('·').pop()?.trim() || name;
              return (
                <button
                  key={name || i}
                  type="button"
                  onClick={() => onSelectAuthor(shortKey)}
                  className="ghost-link"
                  style={{ fontSize: 13, gap: 8 }}
                >
                  <span className="mono-num" style={{ color: 'var(--ochre)', fontSize: 10 }}>0{i + 1}</span>
                  <span style={{ fontFamily: 'var(--font-serif-cn)' }}>{name}</span>
                  <span className="mono-num" style={{ fontSize: 10, color: 'var(--ink-3)' }}>{a.readTime}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fine Micro-Calendar + Hurst R/S Fractal Persistence Telemetry */}
        {heatmap.length > 0 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
              <span className="eyebrow" style={{ fontSize: 13.5, marginBottom: 0 }}>
                近 {heatmap.length} 日分形节律 · Hurst H = {hurstStats.hurst.toFixed(3)} · 盒维数 D_T = {hurstStats.fractalDim.toFixed(3)}
              </span>
              <span className="mono-num" style={{ fontSize: 10.5, color: 'var(--signal)' }}>
                {hoverDay ? `${hoverDay.date} · ${Math.round(hoverDay.seconds / 60)} 分钟` : hurstStats.regimeZh}
              </span>
            </div>

            <svg viewBox="0 0 520 36" style={{ width: '100%', height: 34, display: 'block', marginBottom: 6 }}>
              <line x1={0} x2={520} y1={33} y2={33} stroke="var(--line)" strokeWidth={0.7} />
              {splinePath && (
                <path d={splinePath} fill="none" stroke="var(--ochre)" strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round" />
              )}
            </svg>

            <div style={{ display: 'flex', gap: 2.5, overflowX: 'auto', paddingBottom: 2 }}>
              {weeks.map((wk, wi) => (
                <div key={wi} style={{ display: 'grid', gridTemplateRows: 'repeat(7, 7px)', gap: 2.5 }}>
                  {wk.map((d) => {
                    const mins = d.seconds / 60;
                    const bg =
                      mins <= 0
                        ? 'var(--surface)'
                        : mins < 20
                          ? 'rgba(114, 207, 165, 0.28)'
                          : mins < 60
                            ? 'rgba(114, 207, 165, 0.62)'
                            : 'var(--signal)';
                    return (
                      <span
                        key={d.date}
                        onMouseEnter={() => setHoverDay(d)}
                        onMouseLeave={() => setHoverDay(null)}
                        title={`${d.date}: ${Math.round(mins)} 分钟`}
                        style={{
                          width: 7,
                          height: 7,
                          background: bg,
                          borderRadius: 1,
                          display: 'block',
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
