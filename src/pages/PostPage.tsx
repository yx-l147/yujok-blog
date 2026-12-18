import { Link, titleInk } from '../components/layout/motion';
import { chamberEngine } from '../features/audio/chamberEngine';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { publicationNote } from '../features/audio/octave';
import { books, posts } from '../data/contentIndex';
import { useBlogStore } from '../features/progress/useBlogStore';
import { ReadingToolbar } from '../components/ui/ReadingToolbar';
import { WalineSection } from '../components/ui/WalineSection';

export function PostPage() {
  const { slug } = useParams();
  const idx = posts.findIndex((p) => p.slug === slug);
  const post = posts[idx];
  const prev = idx > 0 ? posts[idx - 1] : null;
  const next = idx >= 0 && idx + 1 < posts.length ? posts[idx + 1] : null;
  const bookmarked = useBlogStore((s) => s.bookmarkedSlugs);
  const toggleBookmark = useBlogStore((s) => s.toggleBookmark);
  const [fontSize, setFontSize] = useState(18);
  const [focusMode, setFocusMode] = useState(true);

  if (!post) {
    return (
      <div style={{ padding: '56px 0' }}>
        <h1 className="display-title">未找到文章</h1>
        <Link to="/" className="ghost-link">返回首页 →</Link>
      </div>
    );
  }

  const saved = bookmarked.includes(`post:${post.slug}`);
  const movementId = post.slug.includes('雨夜')
    ? 'pluie'
    : post.slug.includes('倦怠')
      ? 'gymnopedie'
      : 'spiegel';
  const tone = publicationNote(post.published);

  // Gwern-style contextual shelf marginalia
  const marginaliaBooks = books
    .filter((b) => (b.noteCount ?? 0) > 12 || b.localReview)
    .slice(0, 3);

  return (
    <div className={focusMode ? 'edition focused' : 'edition'}>
      <header className="editorial-head post-pure-head">
        <div>
          <div className="post-meta-line">
            <Link to="/posts" className="text-action">← 文章</Link>
            <span aria-hidden="true">·</span>
            <time dateTime={post.published}>{post.published.replaceAll('-', ' · ')}</time>
            <span aria-hidden="true">·</span>
            <span>约 {post.readMinutes} 分钟</span>
          </div>
          <h1 className="display-title" style={titleInk('/posts/'+post.slug)}>{post.title}</h1>
          {post.description && (
            <p className="lead" style={{ fontFamily: 'var(--font-serif-cn)' }}>{post.description}</p>
          )}
        </div>
        <div className="post-quiet-actions">
          <button
            type="button"
            className="text-action"
            style={{ color: saved ? 'var(--ochre)' : undefined }}
            onClick={() => toggleBookmark(`post:${post.slug}`)}
          >
            {saved ? '★ 已藏' : '☆ 收藏'}
          </button>
          <a href="#comments-section" className="text-action">
            评论
          </a>
        </div>
      </header>

      <ReadingToolbar
        title={post.title}
        excerpt={post.description || post.excerpt}
        fontSize={fontSize}
        onFontSizeChange={setFontSize}
        focusMode={focusMode}
        onToggleFocus={() => setFocusMode((v) => !v)}
        movementId={movementId}
      />

      <div className="edition-layout">
        <article>
          {post.image && (
            <figure className="moonlit-panel" style={{ margin: '0 0 30px', overflow: 'hidden', border: '1px solid var(--line)' }}>
              <img
                src={post.image}
                alt={post.title}
                style={{ width: '100%', maxHeight: 440, objectFit: 'cover', display: 'block' }}
              />
            </figure>
          )}
          <div className="prose-body prose-literary" style={{ fontSize, fontFamily: 'var(--font-serif-cn)' }} dangerouslySetInnerHTML={{ __html: post.html }} />

          {/* Bookish Edition Colophon */}
          <div className="edition-colophon" aria-label="印本尾署">
            <div>
              <div className="colophon-label">发表日期</div>
              <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 13.5 }}>{post.published.replaceAll('-', ' · ')}</div>
            </div>
            <div>
              <div className="colophon-label">篇幅</div>
              <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 13.5, color: 'var(--ink-2)' }}>{post.wordCount} 字</div>
            </div>
            <div>
              <div className="colophon-label">发表日音程</div>
              <button type="button" className="text-action" onClick={() => chamberEngine.playSingleDegree(tone.p, tone.q)}>
                试听 {tone.label} · {tone.name}
              </button>
            </div>
          </div>

          <div className="editorial-divider">完</div>

          <WalineSection
            threadPath={`/posts/${post.slug}/`}
            title="文章评论区"
            subtitle="欢迎留下你的想法。"
          />

          {(prev || next) && (
            <nav
              style={{
                marginTop: 22,
                paddingTop: 18,
                borderTop: '1px solid var(--line)',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 14,
                flexWrap: 'wrap',
              }}
            >
              {prev ? (
                <Link to={`/posts/${prev.slug}`} className="ghost-link">
                  ← 上一篇：{prev.title}
                </Link>
              ) : <span />}
              {next ? (
                <Link to={`/posts/${next.slug}`} className="ghost-link">
                  下一篇：{next.title} →
                </Link>
              ) : <span />}
            </nav>
          )}
        </article>

        {!focusMode && (
          <aside style={{ borderLeft: '1px solid var(--line)', paddingLeft: 20, position: 'sticky', top: 84, display: 'grid', gap: 24 }}>
            <div>
              <div className="eyebrow" style={{ fontSize: 13.5, marginBottom: 10 }}>目录索引</div>
              {post.toc.length > 0 ? (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8, fontSize: 13 }}>
                  {post.toc.map((h) => (
                    <li key={h.id} style={{ paddingLeft: (h.depth - 1) * 10 }}>
                      <a href={`#${h.id}`} style={{ color: 'var(--ink-2)' }}>{h.text}</a>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mono-num">独立散文印本 · {post.wordCount} 字</div>
              )}
            </div>

            {marginaliaBooks.length > 0 && (
              <div style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
                <div className="eyebrow" style={{ fontSize: 13, marginBottom: 10 }}>书斋旁注 · Marginalia</div>
                <div style={{ display: 'grid', gap: 10 }}>
                  {marginaliaBooks.map((bk) => (
                    <Link
                      key={bk.bookId}
                      to={`/book/${bk.bookId}`}
                      style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                    >
                      {bk.cover && (
                        <div className="book-object-cover" style={{ width: 28, height: 40, flexShrink: 0 }}>
                          <img src={bk.cover} alt={bk.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        </div>
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {bk.title}
                        </div>
                        <div className="mono-num" style={{ fontSize: 10, color: 'var(--ink-3)' }}>
                          {bk.noteCount ?? 0} 条划线
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
