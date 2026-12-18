import type { BookNote } from '../types/blog';
import { bookReviews, books, posts, scheduleTerm, thoughts } from '../data/contentIndex';

export interface SearchHit {
  id: string;
  kind: 'post' | 'thought' | 'review' | 'book' | 'note' | 'course';
  title: string;
  subtitle: string;
  route: string;
  score: number;
}

/** Fast pure client keyword & substring search across posts, thoughts, books, notes & schedule */
export function searchBlogLocal(query: string, limit = 14, bookNotes: BookNote[] = []): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);

  const scoreText = (title: string, body: string) => {
    const tLow = title.toLowerCase();
    const bLow = body.toLowerCase();
    let sc = tLow.trim() === q ? 32 : 0;
    for (const term of terms) {
      if (tLow.includes(term)) sc += 20;
      if (bLow.includes(term)) sc += 8;
    }
    return sc;
  };

  const hits: SearchHit[] = [];

  for (const p of posts) {
    const sc = scoreText(p.title, `${p.description} ${p.tags.join(' ')} ${p.rawBody}`);
    if (sc > 0) {
      hits.push({
        id: `post:${p.slug}`,
        kind: 'post',
        title: p.title,
        subtitle: `${p.published} · ${p.excerpt}`,
        route: `/posts/${p.slug}`,
        score: sc + 5,
      });
    }
  }

  for (const t of thoughts) {
    const sc = scoreText(t.title, `${t.tags.join(' ')} ${t.rawBody}`);
    if (sc > 0) {
      hits.push({
        id: `thought:${t.slug}`,
        kind: 'thought',
        title: t.title,
        subtitle: `偶得 · ${t.published} · ${t.excerpt}`,
        route: `/thoughts/${t.slug}`,
        score: sc + 4,
      });
    }
  }

  for (const r of bookReviews) {
    const sc = scoreText(r.title, `${r.summary} ${r.topics.join(' ')} ${r.rawBody}`);
    if (sc > 0) {
      hits.push({
        id: `review:${r.slug}`,
        kind: 'review',
        title: `书评：${r.title}`,
        subtitle: r.summary,
        route: `/book/${r.bookId}`,
        score: sc + 4,
      });
    }
  }

  for (const b of books) {
    const sc = scoreText(b.title, `${b.author} ${b.category ?? ''} ${b.intro ?? ''}`);
    if (sc > 0) {
      hits.push({
        id: `book:${b.bookId}`,
        kind: 'book',
        title: b.title,
        subtitle: `${b.author} · 进度 ${b.progress}%`,
        route: `/book/${b.bookId}`,
        score: sc,
      });
    }
  }

  for (const n of bookNotes) {
    const sc = scoreText(n.bookTitle, n.text);
    if (sc > 0) {
      hits.push({
        id: `note:${n.bookId}:${n.createTime}`,
        kind: 'note',
        title: `划线 · ${n.bookTitle}`,
        subtitle: n.text.slice(0, 110),
        route: `/book/${n.bookId}`,
        score: sc,
      });
    }
  }

  for (const c of scheduleTerm.courses) {
    const sc = scoreText(c.title, `${c.teacher ?? ''} ${c.location}`);
    if (sc > 0) {
      hits.push({
        id: `course:${c.id}`,
        kind: 'course',
        title: `课程 · ${c.title}`,
        subtitle: `周${c.day} 第${c.periodStart}-${c.periodEnd}节 · ${c.location}`,
        route: '/schedule',
        score: sc,
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
