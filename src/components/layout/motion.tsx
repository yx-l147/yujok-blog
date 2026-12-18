import { flushSync } from 'react-dom';
import { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { Link as RouterLink, type LinkProps, useLocation } from 'react-router-dom';

const reduction = matchMedia('(prefers-reduced-motion: reduce)');
function subscribe(onChange: () => void) {
  reduction.addEventListener('change', onChange);
  return () => reduction.removeEventListener('change', onChange);
}

export function useMotion() {
  return useSyncExternalStore(subscribe, () => !reduction.matches);
}

export function Link(props: LinkProps) {
  return <RouterLink viewTransition={useMotion()} {...props} />;
}

// Restore a small set of presentation choices alongside ScrollRestoration.
// A fresh visit gets the original composition. Never retain canvases or sound.
export function historyChoice<T>(initial: T) {
  const entries = new Map<string, T>();
  return function useHistoryChoice() {
    const { key } = useLocation();
    const [value, setValue] = useState<T>(() => entries.get(key) ?? initial);
    useLayoutEffect(() => {
      entries.set(key, value);
      if (entries.size > 16) entries.delete(entries.keys().next().value!);
    }, [key, value]);
    return [value, setValue] as const;
  };
}

// Names derive from the destination so the title can travel back to its
// original position on Back, even after the list has been scrolled.
export function titleInk(route: string) {
  const id = Array.from(route, ch => ch.codePointAt(0)!.toString(16)).join('-');
  return {viewTransitionName: 'ink-' + id, viewTransitionClass: 'ink'};
}

export function bookCover(bookId: string) {
  return {...titleInk('/book/' + bookId), viewTransitionClass: 'binding'};
}

export function changeView(update: () => void) {
  if (!document.startViewTransition || reduction.matches) {
    update();
    return;
  }
  const root = document.documentElement;
  const pass = document.startViewTransition(() => {
    root.dataset.switching = 'panel';
    flushSync(update);
  });
  current = pass;
  pass.finished.finally(() => {
    if (current === pass) {
      delete root.dataset.switching;
      current = undefined;
    }
  });
}

let current: ViewTransition | undefined;
