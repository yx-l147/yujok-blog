import { Link, titleInk } from '../components/layout/motion';
import { useMemo, useState } from 'react';
import { thoughts } from '../data/contentIndex';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

export function ThoughtsPage() {
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const tags = useMemo(() => {
    const s = new Set<string>();
    thoughts.forEach((t) => t.tags.forEach((tg) => s.add(tg)));
    return Array.from(s);
  }, []);

  const filtered = useMemo(
    () => (selectedTag === 'all' ? thoughts : thoughts.filter((t) => t.tags.includes(selectedTag))),
    [selectedTag]
  );

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <header className="editorial-head">
        <div>
          <h1 className="display-title">偶得</h1>
          <p className="lead" style={{ fontFamily: 'var(--font-serif-cn)' }}>
            把来不及整理成完整体系的瞬间，留给黄昏、雨夜与路旁失而复思的日常。
          </p>
        </div>
        <div className="editorial-head-aside" style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 14, color: 'var(--ink-3)' }}>
          {thoughts.length} 篇随想
        </div>
      </header>

      {/* Clean Underlined Tag Bar */}
      <div className="tab-bar" style={{ marginBottom: 42 }}>
        <button
          type="button"
          className={`tab-item ${selectedTag === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedTag('all')}
        >
          全部 ({thoughts.length})
        </button>
        {tags.map((tg) => (
          <button
            key={tg}
            type="button"
            className={`tab-item ${selectedTag === tg ? 'active' : ''}`}
            onClick={() => setSelectedTag(tg)}
          >
            #{tg}
          </button>
        ))}
      </div>

      {/* Pure Unboxed Literary Broadsheet Stream */}
      <div>
        {filtered.map((t, idx) => (
          <article className="thought-leaf" key={t.slug} style={{ paddingBottom: idx === filtered.length - 1 ? 16 : 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 15, color: 'var(--ochre)' }}>
                {ROMAN[idx] ?? idx + 1} · {t.published.replaceAll('-', ' · ')}
              </span>
              <span className="mono-num" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
                {t.tags.map((tg) => `#${tg}`).join('  ')}
              </span>
            </div>

            <h2 className="serif-h2" style={{ ...titleInk('/thoughts/'+t.slug), marginBottom: 18, fontSize: 'clamp(24px, 2.8vw, 32px)' }}>
              <Link to={`/thoughts/${t.slug}`}>{t.title}</Link>
            </h2>

            <div
              className="prose-body prose-literary"
              style={{
                fontFamily: 'var(--font-serif-cn)',
                fontSize: 16,
                lineHeight: 1.96,
                color: 'var(--ink-2)',
                maxHeight: 245,
                overflow: 'hidden',
                maskImage: 'linear-gradient(180deg, #000 72%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(180deg, #000 72%, transparent 100%)',
              }}
              dangerouslySetInnerHTML={{ __html: t.html }}
            />

            <div style={{ marginTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Link to={`/thoughts/${t.slug}`} className="ghost-link">
                展卷阅读全文 →
              </Link>
              <span className="mono-num" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
                {t.rawBody.replace(/\s+/g, '').length} 字
              </span>
            </div>

            {idx < filtered.length - 1 && (
              <div className="editorial-divider">* * *</div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
