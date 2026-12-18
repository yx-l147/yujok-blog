import { useMemo, useState } from 'react';
import { siteConfig } from '../../config';
import { bookReviews, books, posts, thoughts, totalWrittenWords, writingDates } from '../../data/contentIndex';

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

export function SiteCalendarCard() {
  const daysOnline = useMemo(() => {
    const launch = new Date(siteConfig.launchDate).getTime();
    return Math.max(1, Math.floor((Date.now() - launch) / 86400000));
  }, []);

  const allCategoriesCount = useMemo(() => {
    const s = new Set<string>();
    posts.forEach((p) => p.category && s.add(p.category));
    return s.size;
  }, []);

  const allTagsCount = useMemo(() => {
    const s = new Set<string>();
    posts.forEach((p) => p.tags.forEach((t) => s.add(t)));
    thoughts.forEach((t) => t.tags.forEach((tg) => s.add(tg)));
    return s.size;
  }, []);

  const latestDate = useMemo(() => {
    const sorted = [...writingDates].sort((a, b) => b.localeCompare(a));
    return sorted[0] ?? '2026-09-01';
  }, []);

  const [cursorYM, setCursorYM] = useState<{ y: number; m: number }>(() => {
    const [yy, mm] = latestDate.split('-').map(Number);
    return { y: yy || 2026, m: (mm || 9) - 1 };
  });

  const writingSet = useMemo(() => new Set(writingDates), []);

  const cells = useMemo(() => {
    const first = new Date(cursorYM.y, cursorYM.m, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(cursorYM.y, cursorYM.m + 1, 0).getDate();
    const out: ({ day: number; iso: string; active: boolean } | null)[] = [];
    for (let i = 0; i < startOffset; i++) out.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${cursorYM.y}-${String(cursorYM.m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      out.push({ day: d, iso, active: writingSet.has(iso) });
    }
    return out;
  }, [cursorYM, writingSet]);

  const shiftMonth = (delta: number) => {
    const dt = new Date(cursorYM.y, cursorYM.m + delta, 1);
    setCursorYM({ y: dt.getFullYear(), m: dt.getMonth() });
  };

  return (
    <div style={{ display: 'grid', gap: 28 }}>
      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 18 }}>
        <div className="mono-num" style={{ color: 'var(--ochre)', marginBottom: 14, fontSize: 11 }}>
          CHRONICLE LEDGER · 站点年表
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 18px', fontSize: 13.5 }}>
          <div>
            <span className="mono-num" style={{ display: 'block', fontSize: 10.5 }}>书写篇章</span>
            <span style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 18 }}>{posts.length + thoughts.length + bookReviews.length}</span>
          </div>
          <div>
            <span className="mono-num" style={{ display: 'block', fontSize: 10.5 }}>全站字数</span>
            <span style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 18 }}>{totalWrittenWords.toLocaleString()}</span>
          </div>
          <div>
            <span className="mono-num" style={{ display: 'block', fontSize: 10.5 }}>分类与标签</span>
            <span>{allCategoriesCount} 栏 · {allTagsCount} 签</span>
          </div>
          <div>
            <span className="mono-num" style={{ display: 'block', fontSize: 10.5 }}>建站与藏书</span>
            <span>{daysOnline} 天 · {books.length} 册</span>
          </div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="mono-num" style={{ color: 'var(--ink-2)', fontSize: 11 }}>
            {cursorYM.y}.{String(cursorYM.m + 1).padStart(2, '0')} · 落笔轨迹
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="header-tool-btn" onClick={() => shiftMonth(-1)}>
              ‹
            </button>
            <button type="button" className="header-tool-btn" onClick={() => shiftMonth(1)}>
              ›
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center' }}>
          {WEEKDAYS.map((w) => (
            <div key={w} className="mono-num" style={{ fontSize: 10, color: 'var(--ink-3)', paddingBottom: 4 }}>
              {w}
            </div>
          ))}
          {cells.map((c, idx) =>
            c ? (
              <div
                key={c.iso}
                title={c.active ? `${c.iso}：有文章或随笔落笔` : c.iso}
                className="mono-num"
                style={{
                  fontSize: 11,
                  padding: '4px 0',
                  borderBottom: c.active ? '1.5px solid var(--ochre)' : '1.5px solid transparent',
                  color: c.active ? 'var(--ochre)' : 'var(--ink-2)',
                  fontWeight: c.active ? 600 : 400,
                }}
              >
                {c.day}
              </div>
            ) : (
              <div key={`empty-${idx}`} />
            )
          )}
        </div>
      </div>
    </div>
  );
}
