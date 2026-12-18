import { Link, bookCover, titleInk, changeView, historyChoice } from '../components/layout/motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  publishedNoteCount,
  bookReviews,
  books,
  posts,
  readingProfile,
  readingStats,
  thoughts,
} from '../data/contentIndex';
import { SiteCalendarCard } from '../components/ui/SiteCalendarCard';
import { AstrolabeFolioSeal } from '../components/viz/AstrolabeFolioSeal';
import { chamberEngine, PRELUDE_STEP_MS } from '../features/audio/chamberEngine';
import { octave, publicationNote } from '../features/audio/octave';
interface StreamEntry {
  id: string;
  date: string;
  kind: 'post' | 'thought' | 'review';
  kindLabel: string;
  title: string;
  summary: string;
  route: string;
}

const passages = [
  '物或有价，而人之珍视，绝不可被如此轻贱。',
  '毕竟怎么可能隔着屏幕感受到夜风呢？',
  '当主人和奴隶是同一个人时，又该去推翻谁？',
];

const cleanAuthor = (author?: string) =>
  (author ?? '').replace(/^[\[［(（][^\]］)）]{1,4}[\]］)）]\s*/, '').trim();

const FAV_QUOTE = '生活越是激动人心，想到要失去它就越是荒诞。';

const useTimeline = historyChoice<'list' | 'score'>('list');
const useSelectedNote = historyChoice(0);

export function HomePage() {
  const [timelineMode, setTimelineMode] = useTimeline();
  const [selectedScoreIdx, setSelectedScoreIdx] = useSelectedNote();
  const [preview, setPreview] = useState<number | null>(null);
  const [preludePlaying, setPreludePlaying] = useState(false);
  const [sounding, setSounding] = useState<number | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const stopPreludeRef = useRef<(() => void) | null>(null);
  useEffect(() => () => stopPreludeRef.current?.(), []);

  const readHours = (readingStats.totalReadTime / 3600).toFixed(1);
  const recentPulse = (readingStats.heatmap ?? []).slice(-42);
  const maxPulseSec = useMemo(
    () => Math.max(1800, ...recentPulse.map((d) => d.seconds)),
    [recentPulse]
  );

  const favBook = useMemo(
    () =>
      books.find((b) => b.title === (readingProfile.favoriteBook ?? '西西弗神话')) ??
      books.find((b) => (b.noteCount ?? 0) > 50),
    []
  );

  const readingNow = useMemo(
    () =>
      books
        .filter((b) => b.status === 'reading' && b.bookId !== favBook?.bookId && (b.readTime ?? 0) > 0)
        .sort((a, b) => (b.readUpdateTime ?? 0) - (a.readUpdateTime ?? 0))
        .slice(0, 3),
    [favBook?.bookId]
  );

  const stream: StreamEntry[] = [
    ...posts.map((p) => ({
      id: `post:${p.slug}`,
      date: p.published,
      kind: 'post' as const,
      kindLabel: '文章',
      title: p.title,
      summary: passages.find(line => p.rawBody.includes(line)) ?? (p.description || p.excerpt),
      route: `/posts/${p.slug}`,
    })),
    ...thoughts.map((t) => ({
      id: `thought:${t.slug}`,
      date: t.published,
      kind: 'thought' as const,
      kindLabel: '偶得',
      title: t.title,
      summary: passages.find(line => t.rawBody.includes(line)) ?? t.excerpt,
      route: `/thoughts/${t.slug}`,
    })),
    ...bookReviews.map((r) => ({
      id: `review:${r.slug}`,
      date: r.published,
      kind: 'review' as const,
      kindLabel: '书评',
      title: r.title,
      summary: r.summary,
      route: `/book/${r.bookId}`,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  const scored = stream.map((item, idx) => ({ item, idx, deg: publicationNote(item.date) }));
  const active = scored[selectedScoreIdx] ?? scored[0];
  const stop = () => {
    stopPreludeRef.current?.();
    stopPreludeRef.current = null;
    setPreludePlaying(false);
    setSounding(null);
  };
  const playNote = (index: number) => {
    stop();
    const {p, q} = octave[index];
    chamberEngine.playSingleDegree(p, q);
    setSounding(index);
    const id = window.setTimeout(() => setSounding(null), 1400);
    stopPreludeRef.current = () => window.clearTimeout(id);
  };
  const playScore = () => {
    stop();
    if (preludePlaying || !scored.length) return;
    setPreludePlaying(true);
    const cancel = chamberEngine.playPreludeSequence(scored.map(({deg}) => [deg.p,deg.q]), idx => {
      setSelectedScoreIdx(idx);
      setSounding(scored[idx].deg.index);
    });
    const timer = window.setTimeout(stop, scored.length * PRELUDE_STEP_MS + 640);
    stopPreludeRef.current = () => { cancel(); window.clearTimeout(timer); };
  };

  return (
    <div className="home-monograph">
      <AstrolabeFolioSeal preview={timelineMode === 'list' ? preview : null} onPlay={playScore} onNote={playNote} playing={preludePlaying} sounding={sounding} />

      <section className="home-main-grid gallery-spread">
        <div>
          <div className="folio-line">
            <h1 className="serif-h2">近作</h1>
            <button
              className="text-action"
              type="button"
              aria-pressed={timelineMode === 'score'}
              onClick={() => {
                setPreview(null);
                changeView(() => setTimelineMode(mode => mode === 'list' ? 'score' : 'list'));
              }}
            >
              {timelineMode === 'list' ? '查看乐谱' : '返回目录'}
            </button>
          </div>

          {timelineMode === 'list' ? (
            <div className="folio-index score-view">
              {stream.map((item, idx) => (
                <Link key={item.id} to={item.route}
                  onPointerEnter={e => { if (e.pointerType === 'mouse') setPreview(scored[idx].deg.index); }}
                  onPointerLeave={() => setPreview(null)}
                  onFocus={() => setPreview(scored[idx].deg.index)}
                  onBlur={() => setPreview(null)}
                  className={preludePlaying && idx === selectedScoreIdx ? 'is-playing' : ''}>
                  <time style={{ viewTransitionName: `date-${idx}`, viewTransitionClass: 'date' }} dateTime={item.date}>{item.date.replaceAll('-', '.')}</time>
                  <div className="folio-entry-body">
                    <span className="folio-entry-title" style={titleInk(item.route)}>{item.title}</span>
                    {idx < 3 && item.summary && (
                      <p className="folio-entry-excerpt">{item.summary}</p>
                    )}
                  </div>
                  <small>{item.kindLabel}</small>
                </Link>
              ))}
            </div>
          ) : (
            <div className="score-engraving-sheet score-view">
              <div className="score-lead">
                <span>每个音，取自一篇近作的发表日。</span>
                <button className="text-action" type="button" onClick={playScore}>
                  {preludePlaying ? '停止演奏' : '从头演奏'}
                </button>
              </div>
              <div className="staff" role="group" aria-label="近作乐谱，选择音符试听并查看原文">
                <span aria-hidden="true" className="clef">𝄞</span>
                {scored.map(({item, idx, deg}) => (
                  <button key={item.id} type="button" aria-label={`${item.title}，${deg.name} ${deg.label}`}
                    aria-pressed={idx === selectedScoreIdx}
                    onClick={() => { setSelectedScoreIdx(idx); playNote(deg.index); }}>
                    <span className={`note-head ${deg.index === 0 ? 'ledger' : ''} ${deg.index >= 6 ? 'down' : ''}`}
                      style={{ top: 80 - deg.index * 6 }} />
                    <i>{deg.label}</i>
                    <time style={{ viewTransitionName: `date-${idx}`, viewTransitionClass: 'date' }} dateTime={item.date}>{item.date.slice(5).replace('-', '.')}</time>
                  </button>
                ))}
              </div>
              {active && (
                <Link key={active.item.id} className="score-caption" to={active.item.route}>
                  <small>{active.item.date}　{active.deg.name} · {active.deg.label}</small>
                  <strong style={titleInk(active.item.route)}>{active.item.title} →</strong>
                  <p>{active.item.summary}</p>
                </Link>
              )}
            </div>
          )}
          <Link to="/archive" className="text-action archive-link">全部归档 →</Link>
        </div>
        <aside className="home-shelf">
          <div className="folio-line">
            <h2 className="serif-h2">读书</h2>
            <Link to="/book" className="text-action">书架 · {books.length} 册 →</Link>
          </div>

          {favBook && (
            <Link className="shelf-fav" to={`/book/${favBook.bookId}`}>
              {favBook.cover && (
                <div className="book-object-cover shelf-fav-cover">
                  <img src={favBook.cover} alt={favBook.title} style={bookCover(favBook.bookId)} />
                </div>
              )}
              <div className="shelf-fav-body">
                <small>挚爱 · {cleanAuthor(favBook.author)}</small>
                <h3>{favBook.title}</h3>
                <p>「{FAV_QUOTE}」</p>
              </div>
            </Link>
          )}

          {readingNow.length > 0 && (
            <div className="shelf-reading-list" aria-label="近期在读">
              {readingNow.map((b) => (
                <Link key={b.bookId} to={`/book/${b.bookId}`} className="shelf-reading-row">
                  <div className="shelf-reading-meta">
                    <span className="shelf-reading-title">{b.title}</span>
                    <span className="shelf-reading-author">{cleanAuthor(b.author)}</span>
                  </div>
                  <span className="shelf-reading-progress">{b.progress}%</span>
                </Link>
              ))}
            </div>
          )}

          <div className="shelf-colophon">
            <div className="shelf-colophon-head">
              <Link to="/book" className="shelf-colophon-stats">
                {readingStats.readDays} 天 · {readHours} 小时 · {publishedNoteCount.toLocaleString()} 划线
              </Link>
              <button
                type="button"
                className="text-action"
                aria-expanded={calendarOpen}
                onClick={() => setCalendarOpen((v) => !v)}
              >
                {calendarOpen ? '收起' : '日历'}
              </button>
            </div>

            {recentPulse.length > 0 && (
              <Link to="/book" className="shelf-pulse-bars" aria-label="近六周阅读节律">
                {recentPulse.map((d) => {
                  const ratio = d.seconds > 0 ? Math.min(1, d.seconds / maxPulseSec) : 0;
                  const h = d.seconds > 0 ? Math.max(3, Math.round(ratio * 14)) : 2;
                  return (
                    <span
                      key={d.date}
                      className={d.seconds > 0 ? 'is-active' : ''}
                      style={{ height: h }}
                      title={`${d.date} · ${Math.round(d.seconds / 60)} 分钟`}
                    />
                  );
                })}
              </Link>
            )}

            {calendarOpen && (
              <div className="shelf-calendar-drawer">
                <SiteCalendarCard />
              </div>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
}

