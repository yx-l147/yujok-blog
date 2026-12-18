import { Link, bookCover } from '../components/layout/motion';
import { WithBookNotes } from '../data/useBookNotes';
import type { BookNote } from '../types/blog';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { bookMap, bookReviews, books, posts, thoughts } from '../data/contentIndex';
import { useBlogStore } from '../features/progress/useBlogStore';
import { CHAMBER_MOVEMENTS, chamberEngine, type ChamberTelemetry } from '../features/audio/chamberEngine';
import { WalineSection } from '../components/ui/WalineSection';

const STATUS_META: Record<string, { label: string; color: string }> = {
  reading: { label: '在读中', color: 'var(--signal)' },
  finished: { label: '已读完', color: 'var(--ochre)' },
  wishlist: { label: '待启封', color: 'var(--ink-3)' },
};

export function BookDetailPage() {
  return <WithBookNotes>{notes => <LibraryView bookNotes={notes} />}</WithBookNotes>;
}

function LibraryView({ bookNotes }: { bookNotes: BookNote[] }) {
  const { id } = useParams();
  const bookIndex = books.findIndex((b) => b.bookId === id);
  const book = id ? bookMap.get(id) : undefined;

  const bookmarkedSlugs = useBlogStore((s) => s.bookmarkedSlugs);
  const toggleBookmark = useBlogStore((s) => s.toggleBookmark);
  const annotationsMap = useBlogStore((s) => s.bookAnnotations);
  const addAnnotation = useBlogStore((s) => s.addBookAnnotation);
  const removeAnnotation = useBlogStore((s) => s.removeBookAnnotation);

  const [noteQuery, setNoteQuery] = useState('');
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [showAllNotes, setShowAllNotes] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [audioState, setAudioState] = useState<ChamberTelemetry>(() => chamberEngine.getState());

  useEffect(() => chamberEngine.subscribe(setAudioState), []);

  const allBookNotes = useMemo(
    () => (book ? bookNotes.filter((n) => n.bookId === book.bookId && n.text && !n.text.includes('TODO')) : []),
    [book, bookNotes]
  );

  const chapters = useMemo(() => {
    const counts = new Map<string, number>();
    allBookNotes.forEach((n) => {
      if (n.chapter) counts.set(n.chapter, (counts.get(n.chapter) ?? 0) + 1);
    });
    return Array.from(counts.entries());
  }, [allBookNotes]);

  const filteredNotes = useMemo(() => {
    const q = noteQuery.trim().toLowerCase();
    return allBookNotes.filter((n) => {
      if (chapterFilter !== 'all' && n.chapter !== chapterFilter) return false;
      if (!q) return true;
      return n.text.toLowerCase().includes(q) || (n.chapter ?? '').toLowerCase().includes(q);
    });
  }, [allBookNotes, chapterFilter, noteQuery]);

  const visibleNotes = showAllNotes ? filteredNotes : filteredNotes.slice(0, 4);

  const topCat = (book?.category ?? '').split('-')[0]?.trim() ?? '';
  const sameAuthorBooks = useMemo(
    () =>
      book
        ? books.filter(
            (b) =>
              b.bookId !== book.bookId &&
              book.author &&
              b.author === book.author
          )
        : [],
    [book, bookNotes]
  );

  const relatedBooks = useMemo(() => {
    if (!book) return [];
    const seen = new Set([book.bookId, ...sameAuthorBooks.map((x) => x.bookId)]);
    return books
      .filter((b) => !seen.has(b.bookId) && (!topCat || (b.category ?? '').startsWith(topCat)))
      .sort((a, b) => (b.localReview ? 1 : 0) - (a.localReview ? 1 : 0) || (b.noteCount ?? 0) - (a.noteCount ?? 0) || (b.publicRating ?? 0) - (a.publicRating ?? 0))
      .slice(0, 6);
  }, [book, topCat, sameAuthorBooks]);

  const categoryBookCount = useMemo(
    () => (topCat ? books.filter((b) => (b.category ?? '').startsWith(topCat)).length : books.length),
    [topCat]
  );

  const relatedWritings = useMemo(() => {
    if (!book) return [];
    const keywords = [
      book.title.replace(/[（(].*[)）]/g, ''),
      book.author.replace(/\[.*?\]/g, ''),
      topCat,
      ...(book.localReview?.topics ?? []),
    ]
      .filter(Boolean)
      .map((s) => s!.toLowerCase());

    const items: { label: string; kind: string; route: string; date: string }[] = [];
    posts.forEach((p) => {
      const hay = `${p.title} ${p.description} ${p.tags.join(' ')} ${p.category}`.toLowerCase();
      if (keywords.some((kw) => kw.length >= 2 && hay.includes(kw))) {
        items.push({ label: p.title, kind: '博文', route: `/posts/${p.slug}`, date: p.published });
      }
    });
    thoughts.forEach((t) => {
      const hay = `${t.title} ${t.excerpt} ${t.tags.join(' ')}`.toLowerCase();
      if (keywords.some((kw) => kw.length >= 2 && hay.includes(kw))) {
        items.push({ label: t.title, kind: '偶得', route: `/thoughts/${t.slug}`, date: t.published });
      }
    });
    bookReviews.forEach((r) => {
      if (r.bookId !== book.bookId) {
        const hay = `${r.title} ${r.summary} ${r.topics.join(' ')}`.toLowerCase();
        if (keywords.some((kw) => kw.length >= 2 && hay.includes(kw))) {
          items.push({ label: r.title, kind: '书评', route: `/book/${r.bookId}`, date: r.published });
        }
      }
    });
    return items.slice(0, 4);
  }, [book, topCat]);

  if (!book) {
    return (
      <div style={{ padding: '64px 0' }}>
        <h1 className="display-title">未找到藏书</h1>
        <Link to="/book" className="ghost-link">返回书架观测台 →</Link>
      </div>
    );
  }

  const prevBook = bookIndex > 0 ? books[bookIndex - 1] : null;
  const nextBook = bookIndex >= 0 && bookIndex + 1 < books.length ? books[bookIndex + 1] : null;
  const isSaved = bookmarkedSlugs.includes(`book:${book.bookId}`);
  const personalNotes = annotationsMap[book.bookId] ?? [];

  const publishYear = book.publishTime ? new Date(book.publishTime).getFullYear() : null;
  const readMinutes = Math.round((book.readTime ?? 0) / 60);
  const readHours = book.readTime && book.readTime >= 3600 ? (book.readTime / 3600).toFixed(1) : null;
  const statusInfo = STATUS_META[book.status] ?? STATUS_META.wishlist;
  const wereadUrl =
    book.deepLink ||
    `https://weread.qq.com/web/search/books?keyword=${encodeURIComponent(`${book.title} ${book.author}`.trim())}`;
  const doubanUrl = `https://search.douban.com/book/subject_search?search_text=${encodeURIComponent(
    book.isbn || `${book.title} ${book.author}`.trim()
  )}`;
  const syncDate = book.readUpdateTime
    ? new Date(book.readUpdateTime * 1000).toISOString().slice(0, 10)
    : null;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(`「${text}」—— ${book.author}《${book.title}》`);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div style={{ paddingTop: 28 }}>
      {/* Top Breadcrumb */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <Link to="/book" className="ghost-link" style={{ fontSize: 13 }}>
          ← 返回书架观测台
        </Link>
        <div className="mono-num" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
          {book.category ?? '数字藏书'}{syncDate ? ` · 最近同步 ${syncDate}` : ''}
        </div>
      </div>

      {/* Main Two-Column Book Monograph */}
      <div className="book-monograph-grid">
        {/* Left Sticky Cover & Quick Actions Column */}
        <aside style={{ width: '100%', maxWidth: 260, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            className="cover-frame"
            style={{
              ...bookCover(book.bookId),
              aspectRatio: '3 / 4.25',
              boxShadow: 'var(--cover-shadow)',
              border: book.localReview ? '1px solid var(--ochre)' : '1px solid var(--line)',
            }}
          >
            {book.cover ? (
              <img src={book.cover} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            ) : (
              <div
                style={{
                  padding: 20,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '8px solid var(--bg)',
                  background: 'var(--surface)',
                }}
              >
                <span className="mono-num" style={{ color: 'var(--ochre)', fontSize: 10 }}>EX LIBRIS</span>
                <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 20, lineHeight: 1.4 }}>{book.title}</div>
                <div className="mono-num" style={{ fontSize: 11, color: 'var(--ink-2)' }}>{book.author}</div>
              </div>
            )}
          </div>

          {/* Reading Status & Progress */}
          <div style={{ paddingTop: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusInfo.color }} />
                <span>{statusInfo.label}</span>
              </span>
              <span className="mono-num" style={{ color: 'var(--ink-2)' }}>{book.progress}%</span>
            </div>
            <div style={{ height: 2, background: 'var(--surface)', width: '100%' }}>
              <div style={{ height: '100%', width: `${Math.min(100, book.progress)}%`, background: statusInfo.color }} />
            </div>
          </div>

          {/* Actions & External Links */}
          <div style={{ display: 'grid', gap: 10, paddingTop: 6, borderTop: '1px solid var(--line)' }}>
            <button
              type="button"
              onClick={() => toggleBookmark(`book:${book.bookId}`)}
              className="ghost-link"
              style={{ justifyContent: 'space-between', width: '100%', color: isSaved ? 'var(--ochre)' : undefined }}
            >
              <span>{isSaved ? '★ 已收入收藏夹' : '☆ 收藏到书单'}</span>
              <span className="mono-num" style={{ fontSize: 10.5 }}>{isSaved ? 'SAVED' : 'SAVE'}</span>
            </button>
            <a href={wereadUrl} target="_blank" rel="noreferrer" className="ghost-link" style={{ justifyContent: 'space-between', width: '100%' }}>
              <span>在微信读书中打开</span>
              <span className="mono-num" style={{ fontSize: 10.5 }}>↗</span>
            </a>
            <a href={doubanUrl} target="_blank" rel="noreferrer" className="ghost-link" style={{ justifyContent: 'space-between', width: '100%' }}>
              <span>在豆瓣检索此书</span>
              <span className="mono-num" style={{ fontSize: 10.5 }}>↗</span>
            </a>
            {(() => {
              const mvId = topCat.includes('文学')
                ? 'pavane'
                : topCat.includes('哲学') || topCat.includes('历史')
                  ? 'goldberg'
                  : topCat.includes('科学')
                    ? 'spiegel'
                    : 'gymnopedie';
              const mv = CHAMBER_MOVEMENTS.find((m) => m.id === mvId) ?? CHAMBER_MOVEMENTS[0];
              const isPlaying =
                audioState.playing && CHAMBER_MOVEMENTS[audioState.movementIndex]?.id === mv.id;
              return (
                <button
                  type="button"
                  onClick={() => chamberEngine.toggleMovementById(mv.id)}
                  className="ghost-link"
                  style={{
                    justifyContent: 'space-between',
                    width: '100%',
                    color: isPlaying ? 'var(--ochre)' : undefined,
                  }}
                >
                  <span>{isPlaying ? `❚❚ 伴读中：${mv.title.split('·')[1]?.trim()}` : `𝄞 伴读：${mv.title.split('·')[1]?.trim()}`}</span>
                  <span className="mono-num" style={{ fontSize: 10.5 }}>{isPlaying ? 'ON' : 'PLAY'}</span>
                </button>
              );
            })()}
          </div>
        </aside>

        {/* Right Detailed Literary & Telemetry Folio */}
        <div style={{ minWidth: 0 }}>
          <header style={{ paddingBottom: 24, borderBottom: '1px solid var(--line)', marginBottom: 26 }}>
            <div className="eyebrow">
              <span>{book.category ?? 'Ex Libris'}</span>
            </div>
            <h1 className="display-title" style={{ fontSize: 'clamp(28px, 3.6vw, 42px)', marginBottom: 10 }}>
              {book.title}
            </h1>
            <p className="lead" style={{ fontFamily: 'var(--font-serif-cn)', marginBottom: 14 }}>
              {book.author}
              {book.translator ? ` · 译 / ${book.translator}` : ''}
            </p>

            {/* Publishing Meta Line */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 18px', fontSize: 12.5, color: 'var(--ink-2)', marginBottom: 14 }}>
              {book.publisher && <span>出版社：{book.publisher}</span>}
              {publishYear && !Number.isNaN(publishYear) && <span>出版年：{publishYear}</span>}
              {book.isbn && <span className="mono-num">ISBN {book.isbn}</span>}
            </div>

            {/* Public Rating */}
            {book.publicRating && book.publicRating > 0 && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <span style={{ display: 'inline-flex', gap: 2, color: 'var(--ochre)' }} aria-label={`评分 ${book.publicRating}`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <svg key={i} viewBox="0 0 24 24" width={14} height={14} fill={i < Math.round(book.publicRating! / 2) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.5}>
                      <path d="M12 2l2.9 6.9L22 10l-5.5 4.7L18 22l-6-3.6L6 22l1.5-7.3L2 10l7.1-1.1z" />
                    </svg>
                  ))}
                </span>
                <span style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 16, color: 'var(--ochre)' }}>
                  {book.publicRating.toFixed(1)}
                </span>
                {book.ratingCount && (
                  <span className="mono-num" style={{ fontSize: 11 }}>({book.ratingCount} 人评价)</span>
                )}
              </div>
            )}
          </header>

          {/* 4-Metric Personal Reading Ledger */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
              gap: 16,
              paddingBottom: 24,
              marginBottom: 28,
              borderBottom: '1px solid var(--line)',
            }}
          >
            <div>
              <div className="mono-num" style={{ fontSize: 10.5, marginBottom: 4 }}>阅读时长</div>
              <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 22 }}>
                {readHours ? `${readHours} 小时` : `${readMinutes} 分钟`}
              </div>
            </div>
            <div>
              <div className="mono-num" style={{ fontSize: 10.5, marginBottom: 4 }}>同步笔记</div>
              <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 22 }}>
                {Math.max(book.noteCount ?? 0, allBookNotes.length)} 条
              </div>
            </div>
            <div>
              <div className="mono-num" style={{ fontSize: 10.5, marginBottom: 4 }}>划线标记</div>
              <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 22 }}>{book.bookmarkCount ?? 0} 处</div>
            </div>
            <div>
              <div className="mono-num" style={{ fontSize: 10.5, marginBottom: 4 }}>同分类书库</div>
              <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 22 }}>{categoryBookCount} 册</div>
            </div>
          </div>

          {/* Book Synopsis / Intro */}
          <section style={{ paddingBottom: 28, marginBottom: 30, borderBottom: '1px solid var(--line)' }}>
            <div className="eyebrow" style={{ fontSize: 14, marginBottom: 10 }}>书籍简介</div>
            {book.intro ? (
              <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 15, color: 'var(--ink-2)', lineHeight: 1.9 }}>
                {book.intro.split('\n').map((p, idx) =>
                  p.trim() ? <p key={idx} style={{ margin: '0 0 10px' }}>{p.trim()}</p> : null
                )}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-3)', lineHeight: 1.8 }}>
                微信读书公开快照中暂未同步本书的出版简介。你可以通过左侧「在微信读书中打开」或「在豆瓣检索此书」查阅完整出版档案与目录，并在下方记录个人批注。
              </p>
            )}
          </section>

          {/* Local Deep Review Essay if Present */}
          {book.localReview && (
            <section style={{ paddingBottom: 32, marginBottom: 34, borderBottom: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                <span className="eyebrow" style={{ fontSize: 14, marginBottom: 0 }}>
                  我的书评 · {book.localReview.rating ?? '-'}/10 · {book.localReview.published}
                </span>
                <span className="mono-num" style={{ color: 'var(--ink-3)' }}>
                  {book.localReview.topics.map((t) => `#${t}`).join('  ')}
                </span>
              </div>
              <h2 className="serif-h2" style={{ marginBottom: 18 }}>{book.localReview.title}</h2>
              <div className="prose-body prose-literary" style={{ fontFamily: 'var(--font-serif-cn)' }} dangerouslySetInnerHTML={{ __html: book.localReview.html }} />
              {book.localReview.quotes.length > 0 && (
                <div style={{ marginTop: 22, display: 'grid', gap: 10 }}>
                  {book.localReview.quotes.map((q, i) => (
                    <blockquote key={i} style={{ margin: 0, padding: '6px 0 6px 16px', borderLeft: '2px solid var(--ochre)', fontSize: 14, color: 'var(--ink-2)' }}>
                      「{q.text}」{q.chapter ? ` —— ${q.chapter}` : ''}
                    </blockquote>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* WeRead Highlights with Chapter Tabs, In-Book Search & Copy */}
          <section style={{ paddingBottom: 32, marginBottom: 34, borderBottom: '1px solid var(--line)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
              <div className="eyebrow" style={{ marginBottom: 0 }}>
                本书划线与笔记 ({allBookNotes.length})
              </div>
              {allBookNotes.length > 0 && (
                <input
                  value={noteQuery}
                  onChange={(e) => setNoteQuery(e.target.value)}
                  placeholder="在书摘中检索…"
                  className="search-line-input"
                  style={{ minWidth: 180 }}
                />
              )}
            </div>

            {chapters.length > 1 && (
              <div className="tab-bar" style={{ marginBottom: 20, gap: 14 }}>
                <button
                  type="button"
                  className={`tab-item ${chapterFilter === 'all' ? 'active' : ''}`}
                  style={{ fontSize: 12 }}
                  onClick={() => setChapterFilter('all')}
                >
                  全部章节
                </button>
                {chapters.slice(0, 6).map(([ch, cnt]) => (
                  <button
                    key={ch}
                    type="button"
                    className={`tab-item ${chapterFilter === ch ? 'active' : ''}`}
                    style={{ fontSize: 12 }}
                    onClick={() => setChapterFilter(ch)}
                  >
                    {ch} ({cnt})
                  </button>
                ))}
              </div>
            )}

            {visibleNotes.length > 0 ? (
              <div style={{ display: 'grid', gap: 18 }}>
                {visibleNotes.map((n, i) => {
                  const k = `${book.bookId}-${i}`;
                  return (
                    <div key={k} style={{ paddingBottom: 16, borderBottom: '1px solid var(--line)' }}>
                      <p style={{ margin: '0 0 8px', fontFamily: 'var(--font-serif-cn)', fontSize: 15.5, lineHeight: 1.88 }}>
                        「{n.text}」
                      </p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <span className="mono-num" style={{ fontSize: 11, color: 'var(--ochre)' }}>
                          {n.chapter ?? '正文摘录'}
                        </span>
                        <button type="button" className="header-tool-btn" onClick={() => void handleCopy(k, n.text)}>
                          {copiedId === k ? '✓ 已复制' : '复制摘录'}
                        </button>
                      </div>
                    </div>
                  );
                })}
                {filteredNotes.length > 4 && (
                  <div>
                    <button type="button" className="ghost-link" onClick={() => setShowAllNotes((v) => !v)}>
                      {showAllNotes ? '收起部分书摘 ↑' : `展开全部 ${filteredNotes.length} 条划线 ↓`}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-3)', lineHeight: 1.8 }}>
                本书暂无已同步的公开划线笔记。若你在微信读书中添加了划线，重新同步书架即可自动呈现在此处。
              </p>
            )}
          </section>

          {/* Local Personal Marginalia / Quick Notes (Persisted in LocalStorage) */}
          <section style={{ paddingBottom: 32, marginBottom: 34, borderBottom: '1px solid var(--line)' }}>
            <div className="eyebrow" style={{ fontSize: 14, marginBottom: 12 }}>
              随读批注（本地笔记 · {personalNotes.length}）
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draftNote.trim()) return;
                addAnnotation(book.bookId, draftNote);
                setDraftNote('');
              }}
              style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: personalNotes.length > 0 ? 18 : 0 }}
            >
              <input
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                placeholder="为这本书写下一句随感、词句摘抄或读后札记…"
                className="search-line-input"
                style={{ flex: 1 }}
              />
              <button type="submit" className="ghost-link" style={{ flexShrink: 0 }}>
                记下 →
              </button>
            </form>

            {personalNotes.length > 0 && (
              <div style={{ display: 'grid', gap: 12 }}>
                {personalNotes.map((pn) => (
                  <div
                    key={pn.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      gap: 14,
                      paddingBottom: 10,
                      borderBottom: '1px solid var(--line)',
                    }}
                  >
                    <div>
                      <p style={{ margin: '0 0 4px', fontFamily: 'var(--font-serif-cn)', fontSize: 14.5, lineHeight: 1.75 }}>
                        {pn.text}
                      </p>
                      <span className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-3)' }}>{pn.createdAt}</span>
                    </div>
                    <button
                      type="button"
                      className="header-tool-btn"
                      onClick={() => removeAnnotation(book.bookId, pn.id)}
                      title="删除此条批注"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Related Blog Writings */}
          {relatedWritings.length > 0 && (
            <section style={{ paddingBottom: 32, marginBottom: 34, borderBottom: '1px solid var(--line)' }}>
              <div className="eyebrow" style={{ fontSize: 14, marginBottom: 14 }}>站内关联书写</div>
              <div>
                {relatedWritings.map((rw) => (
                  <Link key={rw.route} to={rw.route} className="writing-row" style={{ padding: '12px 0' }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
                      <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', color: 'var(--ochre)', fontSize: 14 }}>
                        {rw.kind}
                      </span>
                      <span className="row-title" style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 16 }}>{rw.label}</span>
                    </div>
                    <span className="mono-num" style={{ fontSize: 11 }}>{rw.date}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Same Author & Related Books Gallery */}
          {(sameAuthorBooks.length > 0 || relatedBooks.length > 0) && (
            <section style={{ paddingBottom: 24 }}>
              <div className="eyebrow" style={{ fontSize: 14, marginBottom: 18 }}>
                {sameAuthorBooks.length > 0 ? `同作者与「${topCat}」同类藏书` : `同在「${topCat || '书架'}」里的藏书`}
              </div>
              <div className="related-books-grid">
                {[...sameAuthorBooks, ...relatedBooks].slice(0, 6).map((rb) => (
                  <Link key={rb.bookId} to={`/book/${rb.bookId}`} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div className="cover-frame" style={{ aspectRatio: '2 / 3', boxShadow: 'var(--cover-shadow)', border: '1px solid var(--line)' }}>
                      {rb.cover ? (
                        <img src={rb.cover} alt={rb.title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ padding: 10, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: 'var(--font-serif-cn)', fontSize: 12 }}>
                          {rb.title}
                        </div>
                      )}
                    </div>
                    <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 12.5, lineHeight: 1.35, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {rb.title}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <WalineSection
            threadPath={`/book/${book.bookId}/`}
            title={`《${book.title}》书友评论区`}
            subtitle="公开云端讨论（与上方私密本地批注互不干扰）"
          />
        </div>
      </div>

      {/* Bottom Prev/Next Book Traversal */}
      <nav
        style={{
          marginTop: 42,
          paddingTop: 22,
          borderTop: '1px solid var(--line)',
          display: 'flex',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        {prevBook ? (
          <Link to={`/book/${prevBook.bookId}`} className="ghost-link">
            ← 上一册：{prevBook.title}
          </Link>
        ) : <span />}
        {nextBook && (
          <Link to={`/book/${nextBook.bookId}`} className="ghost-link">
            下一册：{nextBook.title} →
          </Link>
        )}
      </nav>
    </div>
  );
}
