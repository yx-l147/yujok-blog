import { useBookNotes } from '../../data/useBookNotes';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchBlogLocal } from '../../utils/search';

const KIND_LABEL: Record<string, string> = {
  post: '文章',
  thought: '偶得',
  review: '书评',
  book: '藏书',
  note: '划线',
  course: '课表',
};

export function SearchModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const { notes, status } = useBookNotes();
  const hits = query.trim() ? searchBlogLocal(query, 10, notes) : [];

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  const modal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = modal.current!;
    el.showModal();
    input.current?.focus();
    return () => el.close();
  }, []);
  useEffect(() => {
    modal.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [activeIdx, query]);

  return (
    <dialog className="cmd-dialog" ref={modal} aria-label="全站检索" onCancel={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="search-content">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 14,
          }}
        >
          <span className="eyebrow" style={{ marginBottom: 0 }}>
            全站检索
          </span>
          <button type="button" className="header-tool-btn" onClick={onClose}>
            关闭
          </button>
        </div>

        <input
          ref={input}
          aria-label="搜索文章、藏书与划线"
          onKeyDown={e => {
            if (e.nativeEvent.isComposing || !hits.length) return;
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIdx(i => (i + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length);
            } else if (e.key === 'Enter' && hits[activeIdx]) {
              e.preventDefault();
              navigate(hits[activeIdx].route);
              onClose();
            }
          }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索文章、藏书与划线"
          className="search-line-input"
          style={{
            width: '100%',
            padding: '10px 2px',
            fontSize: 16,
            fontFamily: 'var(--font-serif-cn)',
            marginBottom: 18,
          }}
        />

        {!notes && <div className="text-action">{status}</div>}
        {!query.trim() ? (
          <div>
            <div className="mono-num" style={{ fontSize: 10.5, marginBottom: 10 }}>
              试试这些词
            </div>
            <div style={{ display: 'flex', gap: '8px 16px', flexWrap: 'wrap' }}>
              {['西西弗', '弗洛姆', '雨夜', '倦怠', '加缪', '写代码', '阅读', '尼采'].map((s) => (
                <button
                  key={s}
                  type="button"
                  className="ghost-link"
                  style={{ fontSize: 13 }}
                  onClick={() => { setQuery(s); input.current?.focus(); }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : !notes && !hits.length ? null : hits.length === 0 ? (
          <div style={{ padding: '24px 0', color: 'var(--ink-3)', fontSize: 14 }}>
            未检索到与「{query}」匹配的篇章或书摘。
          </div>
        ) : (
          <div style={{ borderTop: '1px solid var(--line)' }}>
            {hits.map((h, i) => {
              const isSel = i === activeIdx;
              return (
                <button
                  key={h.id}
                  type="button"
                  aria-current={isSel}
                  onMouseMove={() => setActiveIdx(i)}
                  onClick={() => {
                    navigate(h.route);
                    onClose();
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '12px 10px',
                    borderBottom: '1px solid var(--line)',
                    background: isSel ? 'var(--ochre-soft)' : 'transparent',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: 14,
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 15.5, color: isSel ? 'var(--ochre)' : 'var(--ink)', marginBottom: 2 }}>
                      {h.title}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {h.subtitle}
                    </div>
                  </div>
                  <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 13.5, color: 'var(--ochre)', flexShrink: 0 }}>
                    {KIND_LABEL[h.kind] ?? h.kind} ↵
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </dialog>
  );
}
