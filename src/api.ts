import type { Article, Category, GuardianResponse, Topic } from './types';

const ENDPOINT = 'https://content.guardianapis.com/search';
const KEY = import.meta.env.VITE_GUARDIAN_API_KEY as string | undefined;

/** Edit these to change what each tab shows. */
const TOPICS: Record<Topic, Record<string, string>> = {
  fashion: { section: 'fashion' },
  luxury: {
    q: '"luxury brand" OR LVMH OR Gucci OR Hermès OR Chanel OR Rolex',
    'query-fields': 'headline,trailText',
  },
  cars: {
    q: 'Ferrari OR Porsche OR Bentley OR Lamborghini OR "Aston Martin" OR "Rolls-Royce" OR cars',
    'query-fields': 'headline,trailText',
    section: 'business|technology|money',
  },
};

const toText = (html = '') =>
  new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '';

async function fetchTopic(topic: Topic, search: string, page: number, signal: AbortSignal) {
  const params = new URLSearchParams({
    ...TOPICS[topic],
    'api-key': KEY!,
    'order-by': 'newest',
    'show-fields': 'thumbnail,trailText',
    'page-size': '12',
    page: String(page),
  });
  if (search) {
    const base = TOPICS[topic].q;
    const term = `"${search.replace(/"/g, '')}"`;
    params.set('q', base ? `(${base}) AND ${term}` : term);
    params.delete('query-fields');
  }

  const res = await fetch(`${ENDPOINT}?${params}`, { signal });
  if (res.status === 429) throw new Error('The daily or per-second request limit was reached. Try again later.');
  if (res.status === 401 || res.status === 403) throw new Error('The API key was rejected. Check your .env file.');
  if (!res.ok) throw new Error(`News request failed (status ${res.status}). Try again.`);

  const { response } = (await res.json()) as GuardianResponse;
  const articles: Article[] = response.results.map((r) => ({
    id: r.id,
    title: r.webTitle,
    summary: toText(r.fields?.trailText),
    url: r.webUrl,
    image: r.fields?.thumbnail,
    publishedAt: r.webPublicationDate,
    topic,
  }));
  return { articles, hasMore: page < response.pages };
}

export async function fetchNews(category: Category, search: string, page: number, signal: AbortSignal) {
  if (!KEY) throw new Error('No API key found. Add VITE_GUARDIAN_API_KEY to a .env file and restart.');
  const topics: Topic[] = category === 'all' ? ['fashion', 'luxury', 'cars'] : [category];
  const results = await Promise.all(topics.map((t) => fetchTopic(t, search, page, signal)));
  return {
    articles: results.flatMap((r) => r.articles),
    hasMore: results.some((r) => r.hasMore),
  };
}

/** Removes duplicates and puts the newest first. */
export function tidy(list: Article[]) {
  return [...new Map(list.map((a) => [a.id, a])).values()].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
}
