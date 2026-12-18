import { Link, titleInk } from '../components/layout/motion';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bookMap, bookReviews, books, posts, thoughts } from '../data/contentIndex';
import { useBlogStore } from '../features/progress/useBlogStore';

export function ArchivePage() {
  const [params] = useSearchParams();
  const [filter, setFilter] = useState<'all' | 'post' | 'thought' | 'review' | 'saved'>('all');
  const [query, setQuery] = useState(params.get('q') ?? '');
  const bookmarkedSlugs = useBlogStore((s) => s.bookmarkedSlugs);

  const allEntries = useMemo(() => {
    return [
      ...posts.map((p) => ({
        id: `post:${p.slug}`,
        kind: 'post' as const,
        kindLabel: '博文',
        title: p.title,
        date: p.published,
        summary: p.description,
        tags: p.tags.length > 0 ? p.tags : [p.category],
        route: `/posts/${p.slug}`,
      })),
      ...thoughts.map((t) => ({
        id: `thought:${t.slug}`,
        kind: 'thought' as const,
        kindLabel: '偶得',
        title: t.title,
        date: t.published,
        summary: t.excerpt,
        tags: t.tags,
        route: `/thoughts/${t.slug}`,
      })),
      ...bookReviews.map((r) => ({
        id: `review:${r.slug}`,
        kind: 'review' as const,
        kindLabel: '书评',
        title: r.title,
        date: r.published,
        summary: r.summary,
        tags: r.topics,
        route: `/book/${r.bookId}`,
      })),
    ].sort((a, b) => b.date.localeCompare(a.date));
  }, []);

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    allEntries.forEach((e) =>
      e.tags.forEach((t) => {
        if (t) counts.set(t, (counts.get(t) ?? 0) + 1);
      })
    );
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [allEntries]);

  const rows = useMemo(() => {
    return allEntries.filter((it) => {
      if (filter === 'saved' && !bookmarkedSlugs.includes(it.id)) return false;
      if (filter !== 'all' && filter !== 'saved' && it.kind !== filter) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        it.title.toLowerCase().includes(q) ||
        it.summary.toLowerCase().includes(q) ||
        it.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allEntries, filter, query, bookmarkedSlugs]);

  const savedBooks = books.filter((b) => bookmarkedSlugs.includes(`book:${b.bookId}`));

  return (
    <div style={{ maxWidth: 920, margin: '0 auto' }}>
      <header className="editorial-head">
        <div>
          <h1 className="display-title">书写归档</h1>
        </div>
        <div className="mono-num editorial-head-aside" style={{ color: 'var(--ink-2)' }}>
          共收录 {allEntries.length} 篇
        </div>
      </header>

      {/* Underlined Tabs & Line Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 18 }}>
        <div className="tab-bar">
          {(
            [
              ['all', `全部 ${allEntries.length}`],
              ['post', `博文 ${posts.length}`],
              ['thought', `偶得 ${thoughts.length}`],
              ['review', `书评 ${bookReviews.length}`],
              ['saved', `收藏 ${bookmarkedSlugs.length}`],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" className={`tab-item ${filter === k ? 'active' : ''}`} onClick={() => setFilter(k)}>
              {label}
            </button>
          ))}
        </div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索标题、摘要或主题…"
          className="search-line-input"
          style={{ minWidth: 210 }}
        />
      </div>

      <details className="archive-tags">
        <summary>按主题查找</summary>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', marginBottom: 32 }}>
        {allTags.map(([tag, count]) => {
          const active = query === tag;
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
              onClick={() => setQuery(active ? '' : tag)}
            >
              #{tag} ({count})
            </button>
          );
        })}
      </div>

      </details>
      <div style={{ borderTop: '1px solid var(--line)' }}>
        {rows.map((r, idx) => (
          <Link key={r.id} to={r.route} className="writing-row" style={{ alignItems: 'flex-start', padding: '22px 0' }}>
            <div style={{ display: 'flex', gap: 20, alignItems: 'baseline', flexWrap: 'wrap', flex: 1, minWidth: 260 }}>
              <span className="mono-num" style={{ color: 'var(--ink-3)', fontSize: 11, width: 26, flexShrink: 0 }}>
                {String(rows.length - idx).padStart(2, '0')}
              </span>
              <span className="mono-num" style={{ color: 'var(--ochre)', fontSize: 11.5, width: 82, flexShrink: 0 }}>
                {r.date}
              </span>
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 6 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 14, color: 'var(--ink-2)' }}>
                    {r.kindLabel}
                  </span>
                  <span className="row-title" style={{ ...titleInk(r.route), fontFamily: 'var(--font-serif-cn)', fontSize: 19, transition: 'color 0.2s ease' }}>
                    {r.title}
                  </span>
                </div>
                <p className="archive-excerpt" style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.7 }}>
                  {r.summary}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
              {r.tags.slice(0, 3).map((t) => (
                <span key={t} className="mono-num" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
                  #{t}
                </span>
              ))}
            </div>
          </Link>
        ))}

        {rows.length === 0 && savedBooks.length === 0 && (
          <div style={{ padding: '40px 0', color: 'var(--ink-3)', fontSize: 14 }}>
            当前筛选条件下暂无条目。
          </div>
        )}

        {filter === 'saved' &&
          savedBooks.map((bk) => {
            const item = bookMap.get(bk.bookId);
            if (!item) return null;
            return (
              <Link key={item.bookId} to={`/book/${item.bookId}`} className="writing-row">
                <span style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 17 }}>《{item.title}》 · {item.author}</span>
                <span className="ghost-link" style={{ fontSize: 12.5 }}>藏书详情 →</span>
              </Link>
            );
          })}
      </div>
    </div>
  );
}
