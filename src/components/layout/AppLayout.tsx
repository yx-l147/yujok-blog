import { useEffect, useRef, useState } from 'react';
import { Link, useMotion } from './motion';
import { NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { NAV_ITEMS, siteConfig } from '../../config';
import { useBlogStore } from '../../features/progress/useBlogStore';
import { chamberEngine } from '../../features/audio/chamberEngine';
import { prefetchBookNotes } from '../../data/useBookNotes';
import { MusicPlayer } from './MusicPlayer';
import { SearchModal } from './SearchModal';

export function AppLayout() {
  const location = useLocation();
  const motion = useMotion();
  const theme = useBlogStore((s) => s.theme);
  const toggleTheme = useBlogStore((s) => s.toggleTheme);
  const [searchOpen, setSearchOpen] = useState(false);
  const [navHarmonicOn, setNavHarmonicOn] = useState(false);
  const reading = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector(".studio-dialog[open]")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      if (reading.current) {
        const ratio = max > 40 ? Math.min(1,Math.max(0,window.scrollY/max)) : 0;
        reading.current.style.transform = `scaleX(${ratio})`;
      }
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const observer = new ResizeObserver(onScroll);
    observer.observe(document.body);
    onScroll();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [location.pathname]);

  const showProgressHairline =
    location.pathname.startsWith('/posts/') ||
    location.pathname.startsWith('/thoughts/') ||
    location.pathname.startsWith('/book/');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <header className={`site-header ${location.pathname === '/' && !scrolled ? 'is-hero-top' : ''}`}>
        {showProgressHairline && (
          <div
            className="reading-progress-hairline"
            ref={reading} style={{ width: '100%' }}
            aria-hidden="true"
          />
        )}
        <div className="app-container site-header-inner">
          <Link to="/" aria-label="yujok 首页">
            <span className="wordmark">{siteConfig.title}</span>
          </Link>

          <nav className="nav-scale" aria-label="主导航">
            {NAV_ITEMS.map((item) => (
              <NavLink
                viewTransition={motion}
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                title={`${item.title} (${item.ratio})`}
                className={({ isActive }) => `nav-key ${isActive ? 'active' : ''}`}
                onPointerEnter={() => {
                  if (item.to === '/book') prefetchBookNotes();
                }}
                onClick={() => {
                  if (navHarmonicOn) {
                    chamberEngine.playIntervalChime(item.pq[0], item.pq[1], 261.63);
                  }
                }}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="site-tools">
            <MusicPlayer navSound={navHarmonicOn} toggleNavSound={() => setNavHarmonicOn(v => !v)} />
            <button
              type="button"
              className="icon-circle-btn"
              aria-label="全站检索" title="全站检索 (Ctrl/Cmd + K)"
              onClick={() => setSearchOpen(true)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" /></svg>
            </button>
            <button
              type="button"
              className="icon-circle-btn"
              title={theme === 'night' ? '切换到日间' : '切换到夜间'}
              aria-label="切换昼夜"
              onClick={toggleTheme}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {theme === 'night'
                  ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>
                  : <path d="M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z" />}
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="app-container" style={{ flex: 1, width: '100%', paddingBottom: 88, position: 'relative', zIndex: 2 }}>
        <div key={location.pathname} className="page-stage-enter">
          <Outlet />
        </div>
      </main>

      <footer
        style={{
          borderTop: '1px solid var(--line)',
          padding: '44px 0 68px',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div
          className="app-container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
            fontSize: 12.5,
            color: 'var(--ink-3)',
          }}
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 14.5, color: 'var(--ochre)' }}>
              {siteConfig.title}
            </span>
            <span>·</span>
            <span>{siteConfig.license}</span>
            <span>·</span>
            <a href="/rss.xml" style={{ color: 'var(--ink-2)' }}>
              RSS
            </a>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            {siteConfig.links.map((lk) => (
              <a
                key={lk.label}
                href={lk.url}
                target="_blank"
                rel="noreferrer"
                className="mono-num"
                style={{ color: 'var(--ink-2)', fontSize: 11.5 }}
              >
                {lk.label} ↗
              </a>
            ))}
          </div>
        </div>
      </footer>

      <ScrollRestoration />
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </div>
  );
}
