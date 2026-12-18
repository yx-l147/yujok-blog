import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeMode } from '../../types/blog';

export interface BookAnnotation {
  id: string;
  text: string;
  createdAt: string;
}

interface BlogStoreState {
  theme: ThemeMode;
  bookmarkedSlugs: string[];
  bookAnnotations: Record<string, BookAnnotation[]>;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  toggleBookmark: (slug: string) => void;
  addBookAnnotation: (bookId: string, text: string) => void;
  removeBookAnnotation: (bookId: string, id: string) => void;
}

function applyTheme(theme: ThemeMode) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
  }
  try {
    localStorage.setItem('yujok-theme', theme);
  } catch {
    // ignore
  }
}

export const useBlogStore = create<BlogStoreState>()(
  persist(
    (set, get) => ({
      theme: 'night',
      bookmarkedSlugs: [],
      bookAnnotations: {},
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
      toggleTheme: () => {
        const next: ThemeMode = get().theme === 'night' ? 'day' : 'night';
        applyTheme(next);
        set({ theme: next });
      },
      toggleBookmark: (slug) =>
        set((s) => ({
          bookmarkedSlugs: s.bookmarkedSlugs.includes(slug)
            ? s.bookmarkedSlugs.filter((x) => x !== slug)
            : [slug, ...s.bookmarkedSlugs],
        })),
      addBookAnnotation: (bookId, text) =>
        set((s) => {
          const clean = text.trim();
          if (!clean) return s;
          const prev = s.bookAnnotations[bookId] ?? [];
          const entry: BookAnnotation = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            text: clean,
            createdAt: new Date().toISOString().slice(0, 10),
          };
          return {
            bookAnnotations: {
              ...s.bookAnnotations,
              [bookId]: [entry, ...prev],
            },
          };
        }),
      removeBookAnnotation: (bookId, id) =>
        set((s) => {
          const prev = s.bookAnnotations[bookId] ?? [];
          return {
            bookAnnotations: {
              ...s.bookAnnotations,
              [bookId]: prev.filter((item) => item.id !== id),
            },
          };
        }),
    }),
    {
      name: 'yujok-blog-store-v2',
      onRehydrateStorage: () => (state) => {
        if (state?.theme) applyTheme(state.theme);
      },
    }
  )
);
