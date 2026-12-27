import { useCallback, useEffect, useState } from 'react';
import { fetchNews, tidy } from '../api';
import type { Article, Category } from '../types';

const REFRESH_MS = 5 * 60 * 1000;

export function useNews(category: Category, search: string) {
  const key = `${category}|${search}`;
  const [query, setQuery] = useState({ key, page: 1, tick: 0 });
  const [articles, setArticles] = useState<Article[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState<Date>();

  // Reset paging during render when the tab or search changes.
  if (query.key !== key) {
    setQuery({ key, page: 1, tick: 0 });
    setArticles([]);
  }

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetchNews(category, search, query.page, controller.signal)
      .then((data) => {
        setArticles((old) => tidy(query.page === 1 ? data.articles : [...old, ...data.articles]));
        setHasMore(data.hasMore);
        setUpdatedAt(new Date());
        setLoading(false);
      })
      .catch((e: Error) => {
        if (controller.signal.aborted) return;
        setError(e.message);
        setLoading(false);
      });
    return () => controller.abort();
  }, [category, search, query]);

  const refresh = useCallback(() => setQuery((q) => ({ ...q, page: 1, tick: q.tick + 1 })), []);
  const loadMore = () => setQuery((q) => ({ ...q, page: q.page + 1 }));

  // Auto refresh, only on page 1 and while the browser tab is visible.
  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden && query.page === 1) refresh();
    }, REFRESH_MS);
    return () => clearInterval(id);
  }, [query.page, refresh]);

  return { articles, hasMore, loading, error, updatedAt, refresh, loadMore };
}
