import { lazy, Suspense, useEffect, useState } from 'react';
import NewsPage from './pages/NewsPage';

const PAGES = {
  news: { label: 'News', Page: NewsPage },
  brands: { label: 'Brand tracker', Page: lazy(() => import('./pages/BrandTracker')) },
  archive: { label: 'On this day', Page: lazy(() => import('./pages/Archive')) },
  trends: { label: 'Trends', Page: lazy(() => import('./pages/Trends')) },
  game: { label: 'Guess the year', Page: lazy(() => import('./pages/Game')) },
};
type Route = keyof typeof PAGES;

const readRoute = (): Route => {
  const hash = location.hash.slice(1);
  return Object.hasOwn(PAGES, hash) ? (hash as Route) : 'news';
};

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const { Page } = PAGES[route];

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  }, [dark]);

  return (
    <div className="page">
      <header className="masthead">
        <h1>Atelier &amp; Apex</h1>
        <button onClick={() => setDark(!dark)}>{dark ? 'Light mode' : 'Dark mode'}</button>
      </header>
      <div className="chips sections">
        {(Object.keys(PAGES) as Route[]).map((id) => (
          <a key={id} href={`#${id}`} aria-current={route === id ? 'page' : undefined}>{PAGES[id].label}</a>
        ))}
      </div>
      <Suspense fallback={<p role="status">Loading…</p>}>
        <Page />
      </Suspense>
      <footer>Content from <a href="https://open-platform.theguardian.com/">The Guardian Open Platform</a>.</footer>
    </div>
  );
}
