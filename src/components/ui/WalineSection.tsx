import { useEffect, useRef } from 'react';
import type { WalineInstance } from '@waline/client';
import { walineConfig } from '../../config';
import { useBlogStore } from '../../features/progress/useBlogStore';

interface WalineSectionProps {
  /** Explicit comment thread path; defaults to current pathname with trailing slash to preserve original Fuwari Waline threads. */
  threadPath?: string;
  title?: string;
  subtitle?: string;
}

export function normalizeWalinePath(rawPath: string): string {
  const clean = rawPath.split('?')[0]?.split('#')[0] || '/';
  if (clean === '/') return '/';
  return clean.endsWith('/') ? clean : `${clean}/`;
}

export function WalineSection({
  threadPath,
  title = '评论与回响',
  subtitle = '支持 Markdown 和 LaTeX',
}: WalineSectionProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<WalineInstance | null>(null);
  const theme = useBlogStore((s) => s.theme);
  const prevThemeRef = useRef(theme);

  const resolvedPath = normalizeWalinePath(
    threadPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/')
  );

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !walineConfig.enable || !walineConfig.serverURL) return;

    let disposed = false;
    void Promise.all([import('@waline/client'), import('@waline/client/style')]).then(([{ init }]) => {
      if (disposed) return;
      instanceRef.current = init({
        el,
        serverURL: walineConfig.serverURL,
        path: resolvedPath,
        lang: 'zh-CN',
        dark: "html[data-theme='night']",
        pageSize: walineConfig.pageSize,
        requiredMeta: walineConfig.requiredMeta,
        commentSorting: walineConfig.commentSorting,
        reaction: false,
        search: false,
      });
    }).catch(() => {
      if (!disposed) el.textContent = '评论暂时无法载入。';
    });

    return () => {
      disposed = true;
      instanceRef.current?.destroy();
      instanceRef.current = null;
    };
  }, [resolvedPath]);

  // Trigger Waline dark/light CSS reactivity cleanly only when theme actually changes
  useEffect(() => {
    if (prevThemeRef.current === theme) return;
    prevThemeRef.current = theme;
    instanceRef.current?.update({
      dark: "html[data-theme='night']",
    });
  }, [theme]);

  if (!walineConfig.enable) return null;

  return (
    <section
      id="comments-section"
      aria-label="评论区"
      className="wln-editorial-host moonlit-panel"
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          flexWrap: 'wrap',
          gap: 10,
          paddingBottom: 14,
          marginBottom: 18,
          borderBottom: '1px solid var(--line)',
        }}
      >
        <div>
          <h2 className="serif-h3" style={{ fontSize: 19 }}>{title}</h2>
          <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--ink-2)' }}>{subtitle}</p>
        </div>

      </div>

      <div ref={hostRef} className="wln-mount" />
    </section>
  );
}
