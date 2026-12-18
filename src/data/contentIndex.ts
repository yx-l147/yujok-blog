import rawShelf from './weread/shelf.json?catalog';
import rawBangumi from './bangumi.json';
import { scheduleTerm } from './schedule';
import { renderMarkdownDocument } from '../utils/markdown';
import type {
  BangumiCollection,
  BlogGraphEdge,
  BlogGraphNode,
  BookItem,
  BookReviewItem,
  BookReviewQuote,
  PostItem,
  ReadingStats,
  ThoughtItem,
} from '../types/blog';

const markdownModules = import.meta.glob<string>('/src/content/**/*.md', {
  query: '?raw',
  eager: true,
  import: 'default',
});

function formatDateValue(v: unknown): string {
  if (!v) return '2026-06-01';
  const s = String(v).trim();
  return s.slice(0, 10);
}

function asStringArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
  if (typeof v === 'string' && v.trim()) return [v.trim()];
  return [];
}

function extractSlug(filePath: string, folder: string): string {
  const re = new RegExp(`/src/content/${folder}/(.+)\\.md$`);
  const m = filePath.match(re);
  return m ? m[1] : filePath;
}

function resolvePostImage(v: unknown): string | undefined {
  const s = String(v || '').trim();
  if (!s) return undefined;
  if (s.includes('ChatGPT Image') || s.includes('23_28_55')) return '/posts/倦怠配图.png';
  if (s.includes('流星配图')) return '/posts/流星配图.png';
  if (s.startsWith('http') || s.startsWith('/')) return s;
  return `/posts/${s}`;
}

// 1. Parse Posts
export const posts: PostItem[] = Object.entries(markdownModules)
  .filter(([p]) => p.includes('/src/content/posts/'))
  .map(([filePath, raw]) => {
    const parsed = renderMarkdownDocument(raw);
    const d = parsed.data;
    const slug = extractSlug(filePath, 'posts');
    return {
      slug,
      title: String(d.title || slug),
      published: formatDateValue(d.published),
      updated: d.updated ? formatDateValue(d.updated) : undefined,
      draft: d.draft === true,
      description: String(d.description || parsed.excerpt),
      category: String(d.category || '随笔'),
      tags: asStringArray(d.tags),
      series: d.series ? String(d.series) : undefined,
      image: resolvePostImage(d.image),
      rawBody: parsed.body,
      html: parsed.html,
      excerpt: parsed.excerpt,
      wordCount: parsed.wordCount,
      readMinutes: parsed.readMinutes,
      toc: parsed.toc,
    };
  })
  .filter((p) => !p.draft)
  .sort((a, b) => b.published.localeCompare(a.published));

// 2. Parse Thoughts ("偶得")
export const thoughts: ThoughtItem[] = Object.entries(markdownModules)
  .filter(([p]) => p.includes('/src/content/thoughts/'))
  .map(([filePath, raw]) => {
    const parsed = renderMarkdownDocument(raw);
    const d = parsed.data;
    const slug = extractSlug(filePath, 'thoughts');
    return {
      slug,
      title: String(d.title || slug),
      published: formatDateValue(d.published),
      draft: d.draft === true,
      series: String(d.series || '偶得'),
      tags: asStringArray(d.tags),
      pinned: d.pinned === true,
      rawBody: parsed.body,
      html: parsed.html,
      excerpt: parsed.excerpt,
    };
  })
  .filter((t) => !t.draft)
  .sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.published.localeCompare(a.published);
  });

// 3. Parse Book Reviews
export const bookReviews: BookReviewItem[] = Object.entries(markdownModules)
  .filter(([p]) => p.includes('/src/content/book-reviews/'))
  .map(([filePath, raw]) => {
    const parsed = renderMarkdownDocument(raw);
    const d = parsed.data;
    const slug = extractSlug(filePath, 'book-reviews');
    const quotes: BookReviewQuote[] = Array.isArray(d.quotes)
      ? d.quotes
          .map((q) => {
            if (typeof q === 'object' && q !== null && 'text' in q) {
              const qo = q as { text?: unknown; chapter?: unknown };
              return {
                text: String(qo.text || ''),
                chapter: qo.chapter ? String(qo.chapter) : undefined,
              };
            }
            return { text: String(q) };
          })
          .filter((q) => q.text)
      : [];
    const verdictRaw = String(d.verdict || 'recommend');
    const verdict: BookReviewItem['verdict'] =
      verdictRaw === 'avoid' || verdictRaw === 'neutral' ? verdictRaw : 'recommend';
    return {
      slug,
      bookId: String(d.bookId || ''),
      title: String(d.title || slug),
      published: formatDateValue(d.published),
      updated: d.updated ? formatDateValue(d.updated) : undefined,
      draft: d.draft === true,
      summary: String(d.summary || parsed.excerpt),
      verdict,
      rating: typeof d.rating === 'number' ? d.rating : undefined,
      topics: asStringArray(d.topics),
      quotes,
      relatedPosts: asStringArray(d.relatedPosts),
      rawBody: parsed.body,
      html: parsed.html,
    };
  })
  .filter((r) => !r.draft)
  .sort((a, b) => b.published.localeCompare(a.published));

// 4. Parse About Spec
const aboutEntry = Object.entries(markdownModules).find(([p]) =>
  p.endsWith('/src/content/spec/about.md')
);
export const aboutDoc = aboutEntry
  ? renderMarkdownDocument(aboutEntry[1])
  : renderMarkdownDocument('你好，我是 yujok。');

// 5. Enrich WeRead Shelf + Local Book Reviews
interface RawShelfShape {
  books?: Partial<BookItem>[];
  notesUrl: string;
  publishedNoteCount: number;
  stats?: ReadingStats;
  profile?: {
    name?: string;
    favoriteBook?: string;
    totalBooks?: number;
    favBook?: { title?: string; author?: string; cover?: string };
  };
  generatedAt?: string;
}
const shelfRaw = rawShelf as unknown as RawShelfShape;
const reviewByBookId = new Map(bookReviews.map((r) => [r.bookId, r]));

export const books: BookItem[] = (shelfRaw.books ?? []).map((b) => {
  const bookId = String(b.bookId || '');
  const progress = Number(b.progress ?? 0);
  const finishReading = Number(b.finishReading ?? 0);
  const status: BookItem['status'] =
    finishReading === 1 || progress >= 98
      ? 'finished'
      : progress > 0 || (b.readTime ?? 0) > 0
        ? 'reading'
        : 'wishlist';

  return {
    bookId,
    title: String(b.title || '未命名书籍'),
    author: String(b.author || '佚名'),
    cover: b.cover ? String(b.cover) : undefined,
    category: b.category ? String(b.category) : undefined,
    publisher: b.publisher ? String(b.publisher) : undefined,
    translator: b.translator ? String(b.translator) : undefined,
    intro: b.intro ? String(b.intro) : undefined,
    publicRating: typeof b.publicRating === 'number' ? b.publicRating : undefined,
    ratingCount: typeof b.ratingCount === 'number' ? b.ratingCount : undefined,
    publishTime: b.publishTime ? String(b.publishTime) : undefined,
    isbn: b.isbn ? String(b.isbn) : undefined,
    deepLink: b.deepLink ? String(b.deepLink) : undefined,
    finishReading,
    progress,
    readTime: Number(b.readTime ?? 0),
    noteCount: Number(b.noteCount ?? 0),
    reviewCount: Number(b.reviewCount ?? 0),
    bookmarkCount: Number(b.bookmarkCount ?? 0),
    tags: Array.isArray(b.tags) ? b.tags : [],
    readUpdateTime: b.readUpdateTime,
    updateTime: b.updateTime,
    status,
    localReview: reviewByBookId.get(bookId),
  };
});

export const bookMap = new Map(books.map((b) => [b.bookId, b]));
export const { notesUrl, publishedNoteCount } = shelfRaw;
export const readingStats: ReadingStats = shelfRaw.stats ?? {
  totalReadTime: 0,
  readDays: 0,
  readBooks: books.length,
  finishedBooks: 0,
  noteCount: publishedNoteCount,
  heatmap: [],
};
export const readingProfile = {
  name: shelfRaw.profile?.name ?? 'yujok',
  favoriteBook:
    shelfRaw.profile?.favBook?.title ?? shelfRaw.profile?.favoriteBook ?? '西西弗神话',
  favBookAuthor: shelfRaw.profile?.favBook?.author,
  totalBooks: shelfRaw.profile?.totalBooks ?? books.length,
};
export const shelfGeneratedAt = shelfRaw.generatedAt ?? '2026-09-05';

export const writingDates: string[] = [
  ...posts.map((p) => p.published),
  ...thoughts.map((t) => t.published),
  ...bookReviews.map((r) => r.published),
];

export const totalWrittenWords: number =
  posts.reduce((acc, p) => acc + p.wordCount, 0) +
  thoughts.reduce((acc, t) => acc + t.rawBody.replace(/\s+/g, '').length, 0) +
  bookReviews.reduce((acc, r) => acc + r.rawBody.replace(/\s+/g, '').length, 0);

// 6. Bangumi Snapshot + Schedule
interface RawBangumiSnapshot {
  username?: string;
  updatedAt?: string | null;
  items?: BangumiCollection[];
}
export const bangumiSnapshot = rawBangumi as RawBangumiSnapshot;
export { scheduleTerm };

// 7. Knowledge Constellation Graph across Posts, Thoughts, Reviews, Books & Tags
export function buildBlogConstellation(): { nodes: BlogGraphNode[]; edges: BlogGraphEdge[] } {
  const nodes: BlogGraphNode[] = [];
  const edges: BlogGraphEdge[] = [];
  const seenIds = new Set<string>();
  const addNode = (n: BlogGraphNode) => {
    if (!seenIds.has(n.id)) {
      seenIds.add(n.id);
      nodes.push(n);
    }
  };
  const tagOwners = new Map<string, string[]>();
  const registerTag = (tag: string, ownerId: string) => {
    const clean = tag.trim();
    if (!clean) return;
    const arr = tagOwners.get(clean) ?? [];
    if (!arr.includes(ownerId)) arr.push(ownerId);
    tagOwners.set(clean, arr);
  };

  for (const p of posts) {
    const id = `post:${p.slug}`;
    addNode({
      id,
      label: p.title,
      kind: 'post',
      subtitle: p.description,
      meta: `${p.published} · 博文`,
      route: `/posts/${p.slug}`,
      weight: 3,
      date: p.published,
    });
    p.tags.forEach((t) => registerTag(t, id));
    if (p.category) registerTag(p.category, id);
  }

  for (const th of thoughts) {
    const id = `thought:${th.slug}`;
    addNode({
      id,
      label: th.title,
      kind: 'thought',
      subtitle: th.excerpt,
      meta: `${th.published} · 偶得`,
      route: `/thoughts/${th.slug}`,
      weight: 2.6,
      date: th.published,
    });
    th.tags.forEach((t) => registerTag(t, id));
  }

  for (const r of bookReviews) {
    const id = `review:${r.slug}`;
    const book = bookMap.get(r.bookId);
    addNode({
      id,
      label: r.title,
      kind: 'review',
      subtitle: r.summary,
      meta: `${r.published} · 书评${book ? ` · 《${book.title}》` : ''}`,
      route: book ? `/book/${book.bookId}` : '/book',
      weight: 2.8,
      date: r.published,
    });
    r.topics.forEach((t) => registerTag(t, id));
    if (book) {
      const bNodeId = `book:${book.bookId}`;
      edges.push({
        id: `${id}->${bNodeId}`,
        source: id,
        target: bNodeId,
        relation: '深读长评',
      });
    }
  }

  // Highlight top active/noted/reviewed books from WeRead library
  const curatedBooks = [...books]
    .sort((a, b) => {
      const scoreA = (a.localReview ? 500000 : 0) + (a.noteCount ?? 0) * 8000 + (a.readTime ?? 0);
      const scoreB = (b.localReview ? 500000 : 0) + (b.noteCount ?? 0) * 8000 + (b.readTime ?? 0);
      return scoreB - scoreA;
    })
    .slice(0, 28);

  for (const b of curatedBooks) {
    const id = `book:${b.bookId}`;
    addNode({
      id,
      label: b.title.replace(/（[^）]*）/g, '').slice(0, 18),
      kind: 'book',
      subtitle: `${b.author} · ${b.progress}% · ${Math.round((b.readTime ?? 0) / 60)} 分钟`,
      meta: b.category?.split('-')[0] || '藏书',
      route: `/book/${b.bookId}`,
      weight: b.localReview ? 2.6 : 1.8,
    });
    const cat = b.category?.split('-')[0];
    if (cat) registerTag(cat, id);
  }

  // Connect tag hubs & owners
  for (const [tag, owners] of tagOwners.entries()) {
    if (owners.length < 1) continue;
    const tagId = `tag:${tag}`;
    addNode({
      id: tagId,
      label: `#${tag}`,
      kind: 'tag',
      subtitle: `主题聚合节点（连接 ${owners.length} 篇作品/藏书）`,
      meta: '主题坐标',
      route: `/archive?q=${encodeURIComponent(tag)}`,
      weight: Math.min(2.6, 1.2 + owners.length * 0.2),
    });
    for (const ow of owners) {
      edges.push({
        id: `${ow}->${tagId}`,
        source: ow,
        target: tagId,
        relation: '归属主题',
      });
    }
  }

  // Also link the pinned reading thought to top read books if direct tag links are sparse
  const readingThought = thoughts.find((t) => t.slug === 'reading-thoughts');
  if (readingThought) {
    curatedBooks.slice(0, 4).forEach((b) => {
      edges.push({
        id: `thought:reading-thoughts->book:${b.bookId}`,
        source: 'thought:reading-thoughts',
        target: `book:${b.bookId}`,
        relation: '阅读共鸣',
      });
    });
  }

  return { nodes, edges };
}
