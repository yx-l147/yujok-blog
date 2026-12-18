import { useEffect, useState } from 'react';
import {
  CHAMBER_MOVEMENTS,
  chamberEngine,
  type ChamberTelemetry,
} from '../../features/audio/chamberEngine';

interface ReadingToolbarProps {
  title: string;
  excerpt: string;
  fontSize: number;
  onFontSizeChange: (next: number) => void;
  focusMode: boolean;
  onToggleFocus: () => void;
  movementId?: string;
}

export function ReadingToolbar({
  title,
  excerpt,
  fontSize,
  onFontSizeChange,
  focusMode,
  onToggleFocus,
  movementId = 'spiegel',
}: ReadingToolbarProps) {
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [telemetry, setTelemetry] = useState<ChamberTelemetry>(() => chamberEngine.getState());

  useEffect(() => chamberEngine.subscribe(setTelemetry), []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setProgress(100);
        return;
      }
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100)));
      setProgress(pct);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleCopyExcerpt = async () => {
    const snippet = `「${excerpt.replace(/\s+/g, ' ').trim().slice(0, 140)}」—— 《${title}》 · yujok`;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const pairedMovement =
    CHAMBER_MOVEMENTS.find((m) => m.id === movementId) ?? CHAMBER_MOVEMENTS[1];
  const isPlayingThis =
    telemetry.playing && CHAMBER_MOVEMENTS[telemetry.movementIndex]?.id === pairedMovement.id;

  return (
    <details className="toolbar-disclosure">
      <summary>阅读设置与伴读</summary>
      <div className="reading-tools"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          padding: '10px 0',
          marginBottom: 28,
          borderBottom: '1px solid var(--line)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <span className="mono-num" style={{ fontSize: 11, color: 'var(--ochre)' }}>
            已读 {progress}%
          </span>
          <span className="mono-num" style={{ fontSize: 11, color: 'var(--ink-3)' }}>
            字号 {fontSize}px
          </span>
          <button
            type="button"
            className={`header-tool-btn ${isPlayingThis ? 'active' : ''}`}
            onClick={() => chamberEngine.toggleMovementById(pairedMovement.id)}
            title="开启或暂停这篇文字的古典室内乐伴读"
          >
            {isPlayingThis ? `❚❚ 伴读中：${pairedMovement.title.split('·')[1]?.trim()}` : `𝄞 伴读：${pairedMovement.title.split('·')[1]?.trim()}`}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="header-tool-btn"
            onClick={() => onFontSizeChange(Math.max(14, fontSize - 1))}
            title="缩小正文字号"
          >
            A-
          </button>
          <button
            type="button"
            className="header-tool-btn"
            onClick={() => onFontSizeChange(Math.min(22, fontSize + 1))}
            title="放大正文字号"
          >
            A+
          </button>
          <button
            type="button"
            className={`header-tool-btn ${focusMode ? 'active' : ''}`}
            onClick={onToggleFocus}
          >
            {focusMode ? '退出专注' : '专注阅读'}
          </button>
          <button
            type="button"
            className="header-tool-btn"
            onClick={handleCopyExcerpt}
          >
            {copied ? '✓ 已复制摘录' : '复制摘录'}
          </button>
        </div>
      </div>
    </details>
  );
}
