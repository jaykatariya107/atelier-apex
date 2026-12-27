import { useEffect, useState } from 'react';

export interface Item {
  id: string;
  webTitle: string;
  webUrl: string;
  webPublicationDate: string;
  tags?: { id: string; webTitle: string }[];
}
export interface Result {
  total: number;
  results: Item[];
}

const KEY = import.meta.env.VITE_GUARDIAN_API_KEY as string | undefined;
const TTL = 60 * 60 * 1000;
const cache = new Map<string, { at: number; data: Result }>();
let nextSlot = 0;

/** Cached and spaced-out search, so the tools stay inside the free rate limit. */
export async function search(params: Record<string, string>, signal: AbortSignal): Promise<Result> {
  if (!KEY) throw new Error('No API key found. Add VITE_GUARDIAN_API_KEY to a .env file and restart.');
  const query = new URLSearchParams(params).toString();
  const hit = cache.get(query);
  if (hit && Date.now() - hit.at < TTL) return hit.data;

  const wait = Math.max(0, nextSlot - Date.now());
  nextSlot = Date.now() + wait + 1100;
  await new Promise((done) => setTimeout(done, wait));
  signal.throwIfAborted();

  const res = await fetch(`https://content.guardianapis.com/search?${query}&api-key=${KEY}`, { signal });
  if (!res.ok) throw new Error(res.status === 429 ? 'Request limit reached. Try again later.' : `Request failed (status ${res.status}).`);
  const data = ((await res.json()) as { response: Result }).response;
  cache.set(query, { at: Date.now(), data });
  return data;
}

export function useAsync<T>(load: (signal: AbortSignal) => Promise<T>, key: string) {
  const [state, setState] = useState<{ key: string; data?: T; error?: string }>({ key });
  useEffect(() => {
    const c = new AbortController();
    setState({ key });
    load(c.signal)
      .then((data) => !c.signal.aborted && setState({ key, data }))
      .catch((e: Error) => !c.signal.aborted && setState({ key, error: e.message }));
    return () => c.abort();
    // `key` describes everything `load` depends on.
  }, [key]);
  return state.key === key ? state : { key };
}
