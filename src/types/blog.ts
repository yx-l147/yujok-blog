export type ThemeMode = 'night' | 'day';

export interface SocialLink {
  label: string;
  url: string;
  handle?: string;
}

export interface PostItem {
  slug: string;
  title: string;
  published: string;
  updated?: string;
  draft: boolean;
  description: string;
  category: string;
  tags: string[];
  series?: string;
  image?: string;
  rawBody: string;
  html: string;
  excerpt: string;
  wordCount: number;
  readMinutes: number;
  toc: { id: string; text: string; depth: number }[];
}

export interface ThoughtItem {
  slug: string;
  title: string;
  published: string;
  draft: boolean;
  series: string;
  tags: string[];
  pinned: boolean;
  rawBody: string;
  html: string;
  excerpt: string;
}

export interface BookReviewQuote {
  text: string;
  chapter?: string;
}

export interface BookReviewItem {
  slug: string;
  bookId: string;
  title: string;
  published: string;
  updated?: string;
  draft: boolean;
  summary: string;
  verdict: 'recommend' | 'neutral' | 'avoid';
  rating?: number;
  topics: string[];
  quotes: BookReviewQuote[];
  relatedPosts: string[];
  rawBody: string;
  html: string;
}

export interface BookItem {
  bookId: string;
  title: string;
  author: string;
  cover?: string;
  category?: string;
  publisher?: string;
  translator?: string;
  intro?: string;
  publicRating?: number;
  ratingCount?: number;
  publishTime?: string;
  isbn?: string;
  deepLink?: string;
  finishReading: number;
  progress: number;
  readTime?: number;
  noteCount?: number;
  reviewCount?: number;
  bookmarkCount?: number;
  tags?: string[];
  readUpdateTime?: number;
  updateTime?: number;
  status: 'reading' | 'finished' | 'wishlist';
  localReview?: BookReviewItem;
}

export interface BookNote {
  bookId: string;
  bookTitle: string;
  bookCover?: string;
  chapter?: string;
  text: string;
  createTime: string | number;
}

export interface ReadingStats {
  totalReadTime: number;
  readDays: number;
  readBooks: number;
  finishedBooks: number;
  noteCount: number;
  preferTimeWord?: string;
  preferCategoryWord?: string;
  preferCategory?: { title?: string; count?: number; time?: number; categoryName?: string; readTime?: number }[];
  preferAuthor?: { author?: string; name?: string; count?: number; readTime?: string | number; time?: number }[];
  registTime?: number;
  heatmap: { date: string; seconds: number }[];
}

export interface BangumiCollection {
  subject_id: number;
  subject_type: number; // 2 anime, 4 game
  rate: number;
  type: number; // 1 wish, 2 collect, 3 doing, 4 on_hold, 5 dropped
  comment?: string;
  tags?: string[];
  ep_status: number;
  vol_status: number;
  updated_at: string;
  private?: boolean;
  subject?: {
    id: number;
    name: string;
    name_cn?: string;
    short_summary?: string;
    date?: string;
    eps?: number;
    images?: {
      large?: string;
      common?: string;
      medium?: string;
      small?: string;
    };
    score?: number;
    rank?: number;
    tags?: { name: string; count: number }[];
  };
}

export interface BlogGraphNode {
  id: string;
  label: string;
  kind: 'post' | 'thought' | 'review' | 'book' | 'tag';
  subtitle: string;
  meta: string;
  route: string;
  weight: number;
  date?: string;
}

export interface BlogGraphEdge {
  id: string;
  source: string;
  target: string;
  relation: string;
}
