import { Link, titleInk, changeView, historyChoice } from '../components/layout/motion';
import { useMemo, useState } from 'react';
import { posts } from '../data/contentIndex';
import { useBlogStore } from '../features/progress/useBlogStore';

const usePostView = historyChoice<'spread' | 'index'>('spread');

export function PostsPage() {
  const [category, setCategory] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [query, setQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'latest' | 'words' | 'readMinutes'>('latest');
  const [viewMode, setViewMode] = usePostView();
  const [limit, setLimit] = useState<number>(12);

  const bookmarkedSlugs = useBlogStore((s) => s.bookmarkedSlugs);
  const toggleBookmark = useBlogStore((s) => s.toggleBookmark);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) => {
      const cat = p.category || '未分类';
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, []);

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach((p) =>
      p.tags.forEach((t) => {
        if (t) counts.set(t, (counts.get(t) ?? 0) + 1);
      })
    );
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = posts.filter((p) => {
      if (category !== 'all' && (p.category || '未分类') !== category) return false;
      if (selectedTag && !p.tags.includes(selectedTag)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'words') return [...list].sort((a, b) => b.wordCount - a.wordCount);
    if (sortBy === 'readMinutes') return [...list].sort((a, b) => b.readMinutes - a.readMinutes);
    return list;
  }, [category, selectedTag, query, sortBy]);

  const totalWords = useMemo(() => posts.reduce((sum, p) => sum + p.wordCount, 0), []);
  const totalMinutes = useMemo(() => posts.reduce((sum, p) => sum + p.readMinutes, 0), []);

  const displayed = filtered.slice(0, limit);
  const groupedByYear = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    filtered.forEach((p) => {
      const y = (p.published || '2026').slice(0, 4);
      const arr = map.get(y) ?? [];
      arr.push(p);
      map.set(y, arr);
    });
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  return (
    <div>
      {/* Strictly Aligned Open Editorial Header */}
      <header className="editorial-head">
        <div>
          <h1 className="display-title">文章</h1>
        </div>
        <div className="editorial-head-aside">
          <div className="mono-num">{posts.length} 篇 · {totalWords.toLocaleString()} 字 · 约 {totalMinutes} 分钟</div>
        </div>
      </header>

      {/* Dual-Axis Discovery Ribbon */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 14,
        }}
      >
        <div className="tab-bar">
          <button
            type="button"
            className={`tab-item ${category === 'all' ? 'active' : ''}`}
            onClick={() => {
              setCategory('all');
              setLimit(12);
            }}
          >
            全部 ({posts.length})
          </button>
          {categories.map(([cat, cnt]) => (
            <button
              key={cat}
              type="button"
              className={`tab-item ${category === cat ? 'active' : ''}`}
              onClick={() => {
                setCategory(cat);
                setLimit(12);
              }}
            >
              {cat} ({cnt})
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            style={{
              background: 'transparent',
              border: 'none',
              borderBottom: '1px solid var(--line-strong)',
              padding: '6px 2px',
              fontSize: 12.5,
              color: 'var(--ink-2)',
            }}
          >
            <option value="latest">最新发表</option>
            <option value="words">字数最多</option>
            <option value="readMinutes">阅读最深</option>
          </select>

          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(12);
            }}
            placeholder="检索标题、正文或主题…"
            className="search-line-input"
            style={{ minWidth: 200 }}
          />

          <div style={{ display: 'inline-flex', gap: 8 }}>
            <button
              type="button"
              className={`header-tool-btn ${viewMode === 'spread' ? 'active' : ''}`}
              onClick={() => changeView(() => setViewMode('spread'))}
              title="杂志画刊视图"
            >
              画刊
            </button>
            <button
              type="button"
              className={`header-tool-btn ${viewMode === 'index' ? 'active' : ''}`}
              onClick={() => changeView(() => setViewMode('index'))}
              title="紧致年表目录视图"
            >
              目录
            </button>
          </div>
        </div>
      </div>

      {/* Subdued Tag Filter Strip */}
      {tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', marginBottom: 38 }}>
          {tags.map(([tag, cnt]) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                className="mono-num"
                style={{
                  fontSize: 11.5,
                  color: active ? 'var(--ochre)' : 'var(--ink-3)',
                  borderBottom: active ? '1px solid var(--ochre)' : '1px solid transparent',
                  paddingBottom: 2,
                }}
                onClick={() => setSelectedTag(active ? '' : tag)}
              >
                #{tag} ({cnt})
              </button>
            );
          })}
        </div>
      )}

      {/* Filtered Empty Notice */}
      {filtered.length === 0 && (
        <div style={{ padding: '48px 0', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', color: 'var(--ink-3)' }}>
          暂无匹配的长文。可以清除搜索词或切换全部分类查看。
        </div>
      )}

      {/* View Mode 1: Symmetrical Alternating Full-Width Editorial Spreads (Zero Orphan Cards!) */}
      {viewMode === 'spread' && displayed.length > 0 && (
        <div className="post-view">
          {displayed.map((p, idx) => {
            const saved = bookmarkedSlugs.includes(`post:${p.slug}`);
            const reverseMedia = idx % 2 === 1;
            return (
              <article
                key={p.slug}
                className={`post-spread-row ${reverseMedia ? 'is-reversed' : ''}`}
              >
                <div className="post-spread-media">
                  <Link to={`/posts/${p.slug}`} style={{ display: 'block' }}>
                    {p.image ? (
                      <div className="cover-frame" style={{ aspectRatio: '16 / 10', boxShadow: 'var(--cover-shadow)' }}>
                        <img
                          src={p.image}
                          alt={p.title}
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      </div>
                    ) : (
                      <div
                        style={{
                          aspectRatio: '16 / 10',
                          padding: 28,
                          border: '1px solid var(--line-strong)',
                          background: 'var(--bg-2)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span className="eyebrow">{p.category}</span>
                        <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 28 }}>{p.title}</div>
                        <span className="mono-num">{p.published}</span>
                      </div>
                    )}
                  </Link>
                </div>

                <div className="post-spread-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span className="eyebrow" style={{ marginBottom: 0 }}>
                      № {String(filtered.length - idx).padStart(2, '0')} · {p.category} · {p.published}
                    </span>
                    <button
                      type="button"
                      className="header-tool-btn"
                      style={{ color: saved ? 'var(--ochre)' : undefined }}
                      onClick={() => toggleBookmark(`post:${p.slug}`)}
                      title="收藏文章"
                    >
                      {saved ? '★ 已收藏' : '☆ 收藏'}
                    </button>
                  </div>

                  <h2 className="serif-h2" style={{ ...titleInk('/posts/'+p.slug), fontSize: 'clamp(26px, 3vw, 34px)', marginBottom: 14 }}>
                    <Link to={`/posts/${p.slug}`}>{p.title}</Link>
                  </h2>

                  <p style={{ margin: '0 0 20px', fontFamily: 'var(--font-serif-cn)', fontSize: 15, color: 'var(--ink-2)', lineHeight: 1.88 }}>
                    {p.excerpt || p.description}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
                    <Link to={`/posts/${p.slug}`} className="ghost-link">
                      展卷精读（{p.wordCount} 字 · 约 {p.readMinutes} 分钟） →
                    </Link>
                    <span className="mono-num" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
                      {p.tags.slice(0, 3).map((t) => `#${t}`).join('  ')}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}

          {filtered.length > limit && (
            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <button type="button" className="ghost-link" onClick={() => setLimit((n) => n + 12)}>
                继续展阅更多文章 (余 {filtered.length - limit} 篇) ↓
              </button>
            </div>
          )}
        </div>
      )}

      {/* View Mode 2: Yearly Grouped Compact Swiss Index */}
      {viewMode === 'index' && filtered.length > 0 && (
        <div className="post-view" style={{ display: 'grid', gap: 36 }}>
          {groupedByYear.map(([year, list]) => (
            <section key={year}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: 10, borderBottom: '1px solid var(--line-strong)' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 26, color: 'var(--ochre)' }}>
                  {year}
                </span>
                <span className="mono-num" style={{ fontSize: 11 }}>{list.length} 篇</span>
              </div>

              <div>
                {list.map((p) => {
                  const saved = bookmarkedSlugs.includes(`post:${p.slug}`);
                  return (
                    <div
                      key={p.slug}
                      className="writing-row"
                      style={{ padding: '18px 0', alignItems: 'center' }}
                    >
                      <Link to={`/posts/${p.slug}`} style={{ display: 'flex', alignItems: 'baseline', gap: 18, flex: 1, minWidth: 260, flexWrap: 'wrap' }}>
                        <span className="mono-num" style={{ color: 'var(--ink-3)', width: 46, flexShrink: 0 }}>
                          {p.published.slice(5)}
                        </span>
                        <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', color: 'var(--ochre)', fontSize: 14, width: 48, flexShrink: 0 }}>
                          {p.category}
                        </span>
                        <span className="row-title" style={{ ...titleInk('/posts/'+p.slug), fontFamily: 'var(--font-serif-cn)', fontSize: 18.5, transition: 'color 0.2s ease' }}>
                          {p.title}
                        </span>
                      </Link>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexShrink: 0 }}>
                        <span className="mono-num" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
                          {p.wordCount} 字 · {p.readMinutes} min
                        </span>
                        <button
                          type="button"
                          className="header-tool-btn"
                          style={{ color: saved ? 'var(--ochre)' : undefined }}
                          onClick={() => toggleBookmark(`post:${p.slug}`)}
                          title="收藏文章"
                        >
                          {saved ? '★' : '☆'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
