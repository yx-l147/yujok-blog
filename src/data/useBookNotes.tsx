import { useEffect, useState, type ReactNode } from 'react';
import { notesUrl } from './contentIndex';
import type { BookNote } from '../types/blog';

let cached: BookNote[] | undefined;
let pending: Promise<BookNote[]> | undefined;

function getNotes() {
  return pending ??= fetch(notesUrl).then(async response => {
    if (!response.ok) throw new Error(String(response.status));
    const rows: BookNote[] = await response.json();
    if (!Array.isArray(rows)) throw new Error('Invalid highlights');
    return cached = rows;
  }).catch(error => {
    pending = undefined;
    throw error;
  });
}

/** Silently warm up highlights JSON in background without blocking UI. */
export function prefetchBookNotes() {
  if (cached || pending) return;
  void getNotes().catch(() => {});
}

export function useBookNotes() {
  const [notes, setNotes] = useState(cached);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let subscribed = true;
    getNotes().then(rows => { if (subscribed) setNotes(rows); }, () => {
      if (subscribed) setFailed(true);
    });
    return () => { subscribed = false; };
  }, [attempt]);
  const status = failed ? (
    <button className="text-action" type="button" onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>
      划线载入失败，点此重试
    </button>
  ) : <span role="status">正在载入划线…</span>;
  return { notes, status, failed };
}

export function WithBookNotes({ children }: { children: (notes: BookNote[]) => ReactNode }) {
  const { notes, status, failed } = useBookNotes();
  if (notes) return children(notes);
  return <><p>{status}</p>{failed && children([])}</>;
}

