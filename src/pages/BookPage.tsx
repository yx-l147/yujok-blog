import { Link, bookCover, changeView, historyChoice } from '../components/layout/motion';
import { useBookNotes } from '../data/useBookNotes';
import { useEffect, useMemo, useState } from 'react';
import {
  bookReviews,
  books,
  readingProfile,
  readingStats,
  publishedNoteCount,
  shelfGeneratedAt,
} from '../data/contentIndex';
import { ReadingObservatoryViz } from '../components/viz/ReadingObservatoryViz';
import { BabelSpineOrgan } from '../components/viz/BabelSpineOrgan';

function cleanHighlightText(raw: string): string {
  return raw
    .replace(/\[插图\]|\[图片\]/g, '')
    .replace(/^[。，、；：.,;:\s]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function BookPage() {
  const { notes, status, failed } = useBookNotes();
  return <LibraryView bookNotes={notes ?? []} notesLoading={!notes && !failed} notesStatus={status} />;
}

const useLibraryStage = historyChoice<'spotlight' | 'babel' | 'observatory'>('spotlight');

function LibraryView({
  bookNotes,
  notesLoading,
  notesStatus,
}: {
  bookNotes: ReturnType<typeof useBookNotes>['notes'] extends (infer T)[] | undefined ? T[] : never;
  notesLoading: boolean;
  notesStatus: React.ReactNode;
}) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'reading' | 'finished' | 'wishlist' | 'reviewed'>('all');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'default' | 'readTime' | 'progress' | 'notes'>('default');
  const [search, setSearch] = useState('');
  const [noteQuery, setNoteQuery] = useState('');
  const [noteLimit, setNoteLimit] = useState(18);
  const [noteShuffleTick, setNoteShuffleTick] = useState<number>(() => Math.floor(Math.random() * 100000));
  const [pageSize, setPageSize] = useState(30);
  const [stageMode, setStageMode] = useLibraryStage();

  // Cross-book serendipitous highlight pool (up to 3 poetic quotes per book across all 416 books)
  const curatedQuotes = useMemo(() => {
    const byBook = new Map<string, typeof bookNotes>();
    for (const n of bookNotes) {
      const cleaned = cleanHighlightText(n.text);
      const len = cleaned.length;
      if (len < 18 || len > 55 || cleaned.includes('http')) continue;
      const arr = byBook.get(n.bookId) ?? [];
      if (arr.length < 3) {
        arr.push({ ...n, text: cleaned });
        byBook.set(n.bookId, arr);
      }
    }
    const pooled = Array.from(byBook.values()).flat();
    return pooled.length > 0 ? pooled : bookNotes.slice(0, 30);
  }, [bookNotes]);

  const [quoteIdx, setQuoteIdx] = useState<number>(() =>
    curatedQuotes.length > 1 ? Math.floor(Math.random() * curatedQuotes.length) : 0
  );

  // Pick a fresh random quote as soon as background highlights finish arriving
  useEffect(() => {
    if (curatedQuotes.length > 1) {
      setQuoteIdx(Math.floor(Math.random() * curatedQuotes.length));
    }
  }, [curatedQuotes.length]);

  const pickNextRandomQuote = () => {
    if (curatedQuotes.length <= 1) return;
    const currentBookId = curatedQuotes[quoteIdx]?.bookId;
    const otherBookIndices: number[] = [];
    for (let i = 0; i < curatedQuotes.length; i++) {
      if (i !== quoteIdx && curatedQuotes[i].bookId !== currentBookId) {
        otherBookIndices.push(i);
      }
    }
    if (otherBookIndices.length > 0) {
      setQuoteIdx(otherBookIndices[Math.floor(Math.random() * otherBookIndices.length)]);
    } else {
      let next = Math.floor(Math.random() * curatedQuotes.length);
      if (next === quoteIdx) next = (quoteIdx + 1) % curatedQuotes.length;
      setQuoteIdx(next);
    }
  };

  const activeQuote = curatedQuotes[quoteIdx % Math.max(1, curatedQuotes.length)];

  const topCategories = useMemo(() => {
    const counts = new Map<string, number>();
    books.forEach((b) => {
      const rootCat = b.category?.split('-')[0]?.trim();
      if (rootCat) counts.set(rootCat, (counts.get(rootCat) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, []);

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = books.filter((b) => {
      if (statusFilter === 'reviewed' && !b.localReview) return false;
      if (statusFilter !== 'all' && statusFilter !== 'reviewed' && b.status !== statusFilter) return false;
      if (catFilter !== 'all' && !(b.category ?? '').startsWith(catFilter)) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        (b.category ?? '').toLowerCase().includes(q)
      );
    });
    if (sortBy === 'readTime') return [...list].sort((a, b) => (b.readTime ?? 0) - (a.readTime ?? 0));
    if (sortBy === 'progress') return [...list].sort((a, b) => b.progress - a.progress);
    if (sortBy === 'notes') return [...list].sort((a, b) => (b.noteCount ?? 0) - (a.noteCount ?? 0));
    return list;
  }, [statusFilter, catFilter, sortBy, search]);

  const filteredNotes = useMemo(() => {
    const q = noteQuery.trim().toLowerCase();
    const cleaned = bookNotes
      .map((n) => ({ ...n, text: cleanHighlightText(n.text) }))
      .filter((n) => n.text.length >= 6);

    if (q) {
      return cleaned.filter(
        (n) =>
          n.text.toLowerCase().includes(q) ||
          n.bookTitle.toLowerCase().includes(q) ||
          (n.chapter ?? '').toLowerCase().includes(q)
      );
    }

    // Deterministic Fisher-Yates shuffle per shuffleTick so every visit / reshuffle shows diverse books
    const out = [...cleaned];
    let s = (noteShuffleTick + 0x9e3779b9) >>> 0;
    const rand = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }, [bookNotes, noteQuery, noteShuffleTick]);

  const totalHours = (readingStats.totalReadTime / 3600).toFixed(1);
  const featuredReview = bookReviews[0];
  const featuredReviewBook = featuredReview ? books.find((b) => b.bookId === featuredReview.bookId) : undefined;
  const favBookItem =
    books.find((b) => b.title === (readingProfile.favoriteBook ?? '西西弗神话')) ??
    books.find((b) => (b.noteCount ?? 0) > 50);
  const deepReadBookItem = books
    .filter((b) => b.bookId !== favBookItem?.bookId && (b.readTime ?? 0) > 0)
    .sort((a, b) => (b.readTime ?? 0) - (a.readTime ?? 0))[0];

  return (
    <div>
      {/* Compact Header */}
      <header className="editorial-head library-head">
        <div>
          <div className="eyebrow">
            <span>更新于 {shelfGeneratedAt.slice(0, 10)}</span>
          </div>
          <h1 className="display-title">私人藏书</h1>
          <p className="lead book-facts" style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 14 }}>
            <span>{books.length} 册藏书</span><b> · </b><span>阅读 {totalHours} 小时</span><b> · </b>
            <span>{readingStats.readDays} 天</span><b> · </b><span>{publishedNoteCount.toLocaleString()} 条划线</span>
          </p>
        </div>

        <div className="editorial-head-aside">
          <div className="tab-bar" style={{ borderBottom: 'none', gap: 16 }}>
            {(
              [
                ['spotlight', '选读'],
                ['babel', '巴别书库'],
                ['observatory', '阅读星盘'],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                className={`tab-item ${stageMode === m ? 'active' : ''}`}
                style={{ padding: '4px 0 6px', fontSize: 12.5 }}
                onClick={() => changeView(() => setStageMode(m))}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Curated Personal Reading Highlight Plinth (随机跨书划线展台) */}
      {activeQuote && (
        <figure className="book-epigraph" aria-live="polite">
          <div>
            <blockquote key={quoteIdx} className="epigraph-fade">「{activeQuote.text.trim()}」</blockquote>
            <figcaption>
              <Link title={[activeQuote.bookTitle,activeQuote.chapter].filter(Boolean).join(' · ')} to={`/book/${activeQuote.bookId}`}>
                《{activeQuote.bookTitle}》
                {activeQuote.chapter ? ` · ${activeQuote.chapter}` : ''}
              </Link>
              {curatedQuotes.length > 1 && (
                <button
                  type="button"
                  className="text-action"
                  onClick={pickNextRandomQuote}
                >
                  换一句
                </button>
              )}
            </figcaption>
          </div>
        </figure>
      )}

      <div className="library-view">
      {/* Stage Mode 1: Museum Exhibition Dual Spotlight Stage */}
      {stageMode === 'spotlight' && (featuredReview || favBookItem || deepReadBookItem) && (
        <section className="book-exhibition-stage">
          {featuredReview ? (
            <Link to={`/book/${featuredReview.bookId}`} className="book-stage-card">
              {featuredReviewBook?.cover && (
                <img src={featuredReviewBook.cover} alt={featuredReviewBook.title} className="book-tilt-cover" />
              )}
              <div style={{ minWidth: 0 }}>
                <div className="eyebrow" style={{ fontSize: 12.5, marginBottom: 4 }}>
                  书评 · {featuredReview.rating ?? '-'}/10
                </div>
                <h2 className="serif-h3" style={{ fontSize: 21, marginBottom: 6 }}>{featuredReview.title}</h2>
                <p style={{ margin: '0 0 10px', fontFamily: 'var(--font-serif-cn)', fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.65 }}>
                  「{featuredReview.quotes[0]?.text ?? featuredReview.summary}」
                </p>
                <span className="ghost-link" style={{ fontSize: 12 }}>读书评 →</span>
              </div>
            </Link>
          ) : deepReadBookItem && (
            <Link to={`/book/${deepReadBookItem.bookId}`} className="book-stage-card">
              {deepReadBookItem.cover && (
                <img src={deepReadBookItem.cover} alt={deepReadBookItem.title} className="book-tilt-cover" />
              )}
              <div style={{ minWidth: 0 }}>
                <div className="eyebrow" style={{ fontSize: 12.5, marginBottom: 4 }}>
                  深读 · {((deepReadBookItem.readTime ?? 0) / 3600).toFixed(1)} 小时 · {deepReadBookItem.noteCount ?? 0} 条笔记
                </div>
                <h2 className="serif-h3" style={{ fontSize: 21, marginBottom: 4 }}>《{deepReadBookItem.title}》</h2>
                <div className="mono-num" style={{ fontSize: 11, color: 'var(--ink-2)', marginBottom: 8 }}>
                  {deepReadBookItem.author} · {deepReadBookItem.publicRating ? `★ ${deepReadBookItem.publicRating}` : '深度阅读'}
                </div>
                <span className="ghost-link" style={{ fontSize: 12 }}>读批注 →</span>
              </div>
            </Link>
          )}

          {favBookItem && (
            <Link to={`/book/${favBookItem.bookId}`} className="book-stage-card">
              {favBookItem.cover && (
                <img src={favBookItem.cover} alt={favBookItem.title} className="book-tilt-cover" />
              )}
              <div style={{ minWidth: 0 }}>
                <div className="eyebrow" style={{ fontSize: 12.5, marginBottom: 4 }}>
                  偏爱 · {favBookItem.noteCount ?? 0} 条笔记
                </div>
                <h2 className="serif-h3" style={{ fontSize: 21, marginBottom: 4 }}>《{favBookItem.title}》</h2>
                <div className="mono-num" style={{ fontSize: 11, color: 'var(--ink-2)', marginBottom: 8 }}>
                  {favBookItem.author} · {favBookItem.publicRating ? `★ ${favBookItem.publicRating}` : '哲学典籍'}
                </div>
                <span className="ghost-link" style={{ fontSize: 12 }}>读批注 →</span>
              </div>
            </Link>
          )}
        </section>
      )}

      {/* Stage Mode 2: Playable 416-Book Organ of Babel */}
      {stageMode === 'babel' && <BabelSpineOrgan books={books} />}

      {/* Stage Mode 3: Nightingale Polar Rose & 301-Day Rhythm Observatory */}
      {stageMode === 'observatory' && (
        <ReadingObservatoryViz
          stats={readingStats}
          activeCategory={catFilter}
          onSelectCategory={(cat) => setCatFilter(cat)}
          onSelectAuthor={(author) => setSearch(author)}
        />
      )}

      </div>

      {/* Bookshelf Filter Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 12 }}>
        <div className="tab-bar">
          {(
            [
              ['all', `全部 (${books.length})`],
              ['reading', '在读'],
              ['finished', '已读'],
              ['wishlist', '待启'],
              ['reviewed', `书评 (${bookReviews.length})`],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" className={`tab-item ${statusFilter === k ? 'active' : ''}`} onClick={() => setStatusFilter(k)}>
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          {search && (
            <button type="button" className="header-tool-btn" onClick={() => setSearch('')} style={{ color: 'var(--ochre)' }}>
              清除 "{search}" ×
            </button>
          )}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            style={{
              background: 'transparent',
              border: 'none',
              borderBottom: '1px solid var(--line-strong)',
              padding: '5px 2px',
              fontSize: 12.5,
              color: 'var(--ink-2)',
            }}
          >
            <option value="default">最近同步</option>
            <option value="readTime">按时长</option>
            <option value="progress">按进度</option>
            <option value="notes">按划线数</option>
          </select>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索书名或作者…"
            className="search-line-input"
            style={{ minWidth: 180 }}
          />
        </div>
      </div>

      {/* Category Filter Sub-Row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', marginBottom: 24 }}>
        <button
          type="button"
          className="mono-num"
          style={{
            fontSize: 11.5,
            color: catFilter === 'all' ? 'var(--ochre)' : 'var(--ink-3)',
          }}
          onClick={() => setCatFilter('all')}
        >
          全部分类
        </button>
        {topCategories.map(([cat, count]) => (
          <button
            key={cat}
            type="button"
            className="mono-num"
            style={{
              fontSize: 11.5,
              color: catFilter === cat ? 'var(--ochre)' : 'var(--ink-3)',
            }}
            onClick={() => setCatFilter(catFilter === cat ? 'all' : cat)}
          >
            {cat} ({count})
          </button>
        ))}
      </div>

      {/* Gallery Bookshelf Grid — 5 Columns Portrait with Progress & Review Markers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(42%, 152px), 1fr))', gap: '26px 22px', marginBottom: 32 }}>
        {filteredBooks.slice(0, pageSize).map((b) => (
          <Link key={b.bookId} to={`/book/${b.bookId}`} className="book-card-v2" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div
              className="cover-frame book-object-cover"
              style={{
                ...bookCover(b.bookId),
                aspectRatio: '2 / 3',
                border: b.localReview ? '1px solid var(--ochre)' : '1px solid var(--line)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
              }}
            >
              {b.cover ? (
                <img src={b.cover} alt={b.title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div
                  style={{
                    padding: '16px 14px',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    border: '6px solid var(--bg)',
                    background: 'var(--surface)',
                  }}
                >
                  <span className="mono-num" style={{ fontSize: 9.5, color: 'var(--ochre)' }}>EX LIBRIS</span>
                  <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 15, lineHeight: 1.4 }}>{b.title}</div>
                  <div className="mono-num" style={{ fontSize: 10, color: 'var(--ink-3)' }}>{b.author}</div>
                </div>
              )}

              {(b.localReview || (b.progress > 0 && b.progress < 100) || (b.noteCount ?? 0) > 0) && (
                <span
                  className="mono-num"
                  style={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    padding: '2px 6px',
                    fontSize: 9.5,
                    background: 'rgba(12, 13, 17, 0.82)',
                    color: b.localReview ? 'var(--ochre)' : b.progress > 0 ? 'var(--signal)' : '#ede7dc',
                    border: '1px solid rgba(237, 231, 220, 0.2)',
                  }}
                >
                  {b.localReview ? '★ 长评' : b.progress > 0 && b.progress < 100 ? `${b.progress}%` : `${b.noteCount} 注`}
                </span>
              )}
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 14, lineHeight: 1.4, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {b.title}
              </div>
              <div className="mono-num" style={{ fontSize: 10.5, color: 'var(--ink-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {b.author} · {b.status === 'finished' ? '已读完' : b.progress > 0 ? `${b.progress}%` : '待启封'}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filteredBooks.length > pageSize && (
        <div style={{ textAlign: 'center', marginBottom: 42 }}>
          <button type="button" className="ghost-link" onClick={() => setPageSize((s) => s + 30)}>
            继续陈列余下 {filteredBooks.length - pageSize} 册 ↓
          </button>
        </div>
      )}

      {/* Open Literary Highlights Marginalia (Non-blocking, Random Cross-Book Shuffle) */}
      {notesLoading && (
        <section style={{ borderTop: '1px solid var(--line)', paddingTop: 28, color: 'var(--ink-3)', fontSize: 13 }}>
          {notesStatus}
        </section>
      )}
      {bookNotes.length > 0 && (
        <section style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 14, marginBottom: 24 }}>
            <h2 className="serif-h2">公开划线摘录 ({filteredNotes.length.toLocaleString()})</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
              {!noteQuery.trim() && (
                <button
                  type="button"
                  className="text-action"
                  onClick={() => {
                    setNoteShuffleTick((t) => t + 1 + Math.floor(Math.random() * 997));
                    setNoteLimit(18);
                  }}
                >
                  随机换一批 ↻
                </button>
              )}
              <input
                value={noteQuery}
                onChange={(e) => {
                  setNoteQuery(e.target.value);
                  setNoteLimit(18);
                }}
                placeholder="检索书摘关键词…"
                className="search-line-input"
                style={{ minWidth: 220 }}
              />
            </div>
          </div>

          <div key={noteShuffleTick} className="epigraph-fade" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '24px 38px' }}>
            {filteredNotes.slice(0, noteLimit).map((n, idx) => (
              <Link
                key={`${n.bookId}-${idx}`}
                to={`/book/${n.bookId}`}
                style={{
                  paddingBottom: 18,
                  borderBottom: '1px solid var(--line)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <p style={{ margin: 0, fontFamily: 'var(--font-serif-cn)', fontSize: 14.5, lineHeight: 1.85, color: 'var(--ink)' }}>
                  「{n.text}」
                </p>
                <span className="mono-num" style={{ color: 'var(--ochre)', fontSize: 11 }}>
                  —— 《{n.bookTitle}》{n.chapter ? ` · ${n.chapter}` : ''}
                </span>
              </Link>
            ))}
          </div>

          {filteredNotes.length > noteLimit && (
            <div style={{ textAlign: 'center', marginTop: 26 }}>
              <button type="button" className="ghost-link" onClick={() => setNoteLimit((n) => n + 24)}>
                展读更多书摘 (余 {(filteredNotes.length - noteLimit).toLocaleString()} 条) ↓
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
