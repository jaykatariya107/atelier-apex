import { useEffect, useState } from 'react';
import { search } from '../lib/guardian';
import type { Article } from '../types';

const KEY = 'atelier-saved';

function load(): Article[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Article[];
  } catch {
    return [];
  }
}

export function useSaved() {
  const [saved, setSaved] = useState<Article[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
      /* storage is full or blocked: keep the list in memory */
    }
  }, [saved]);

  // Re-fetch saved headlines once a day so stored content doesn't go stale.
  useEffect(() => {
    const last = Number(localStorage.getItem(`${KEY}-checked`) ?? 0);
    if (!saved.length || Date.now() - last < 86_400_000) return;
    const c = new AbortController();
    search({ ids: saved.map((a) => a.id).join(), 'page-size': '50' }, c.signal)
      .then(({ results }) => {
        setSaved((list) => list.flatMap((a) => {
          const fresh = results.find((r) => r.id === a.id);
          return fresh ? [{ ...a, title: fresh.webTitle, url: fresh.webUrl }] : [];
        }).slice(0, 50));
        localStorage.setItem(`${KEY}-checked`, String(Date.now()));
      })
      .catch(() => {});
    return () => c.abort();
  }, []);

  const toggle = (article: Article) =>
    setSaved((list) =>
      list.some((a) => a.id === article.id)
        ? list.filter((a) => a.id !== article.id)
        : [article, ...list].slice(0, 50),
    );

  return { saved, toggle, isSaved: (id: string) => saved.some((a) => a.id === id) };
}
