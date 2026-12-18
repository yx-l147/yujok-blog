import { Link, titleInk } from '../components/layout/motion';
import { chamberEngine } from '../features/audio/chamberEngine';
import { publicationNote } from '../features/audio/octave';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { thoughts } from '../data/contentIndex';
import { useBlogStore } from '../features/progress/useBlogStore';
import { ReadingToolbar } from '../components/ui/ReadingToolbar';
import { WalineSection } from '../components/ui/WalineSection';

export function ThoughtDetailPage() {
  const { slug } = useParams();
  const idx = thoughts.findIndex((t) => t.slug === slug);
  const thought = thoughts[idx];
  const prev = idx > 0 ? thoughts[idx - 1] : null;
  const next = idx >= 0 && idx + 1 < thoughts.length ? thoughts[idx + 1] : null;

  const bookmarked = useBlogStore((s) => s.bookmarkedSlugs);
  const toggleBookmark = useBlogStore((s) => s.toggleBookmark);
  const [fontSize, setFontSize] = useState(17);
  const [focusMode, setFocusMode] = useState(false);

  if (!thought) {
    return (
      <div style={{ padding: '56px 0' }}>
        <h1 className="display-title">未找到随笔</h1>
        <Link to="/thoughts" className="ghost-link">返回偶得 →</Link>
      </div>
    );
  }

  const tone = publicationNote(thought.published);
  const saved = bookmarked.includes(`thought:${thought.slug}`);

  return (
    <div style={{ maxWidth: focusMode ? 640 : 690, margin: '0 auto', transition: 'max-width 200ms ease' }}>
      <header className="editorial-head">
        <div>
          <div className="eyebrow">
            <span>{thought.series} · {thought.published} · {thought.rawBody.replace(/\s+/g, '').length} 字</span>
          </div>
          <h1 className="display-title" style={titleInk('/thoughts/'+thought.slug)}>{thought.title}</h1>
          {!focusMode && (
            <div className="mono-num" style={{ color: 'var(--ink-3)', fontSize: 11.5 }}>
              {thought.tags.map((tg) => `#${tg}`).join('  ')}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <button
            type="button"
            className="header-tool-btn"
            style={{ color: saved ? 'var(--ochre)' : undefined }}
            onClick={() => toggleBookmark(`thought:${thought.slug}`)}
          >
            {saved ? '★ 已收藏' : '☆ 收藏'}
          </button>
          <Link to="/thoughts" className="ghost-link">← 偶得列表</Link>
        </div>
      </header>

      <ReadingToolbar
        title={thought.title}
        excerpt={thought.excerpt || thought.rawBody}
        fontSize={fontSize}
        onFontSizeChange={setFontSize}
        focusMode={focusMode}
        onToggleFocus={() => setFocusMode((v) => !v)}
        movementId={thought.slug === '路旁' ? 'nocturne' : thought.slug.includes('coding') ? 'goldberg' : 'spiegel'}
      />

      <article
        className="prose-body prose-literary"
        style={{ fontFamily: 'var(--font-serif-cn)', fontSize, lineHeight: 2.0 }}
        dangerouslySetInnerHTML={{ __html: thought.html }}
      />

      <div className="editorial-divider">
        {thought.published}　<button type="button" className="text-action" onClick={() => chamberEngine.playSingleDegree(tone.p, tone.q)}>
          试听 {tone.label} · {tone.name}
        </button>
      </div>

      <WalineSection
        threadPath={`/thoughts/${thought.slug}/`}
        title="偶得评论区"
        subtitle="留下一句片刻回响"
      />

      <nav
        style={{
          marginTop: 28,
          paddingTop: 20,
          borderTop: '1px solid var(--line)',
          display: 'flex',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        {prev ? (
          <Link to={`/thoughts/${prev.slug}`} className="ghost-link">
            ← {prev.title}
          </Link>
        ) : <span />}
        {next && (
          <Link to={`/thoughts/${next.slug}`} className="ghost-link">
            {next.title} →
          </Link>
        )}
      </nav>
    </div>
  );
}
