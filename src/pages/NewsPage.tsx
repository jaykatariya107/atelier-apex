import { useEffect, useState } from 'react';
import { ArticleCard } from '../components/ArticleCard';
import { QuickView } from '../components/QuickView';
import { useSaved } from '../hooks/useSaved';
import { useNews } from '../hooks/useNews';
import type { Article, Category } from '../types';

const TABS: { id: Category; label: string }[] = [
  { id: 'all', label: 'Latest' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'cars', label: 'Cars' },
];

export default function NewsPage() {
  const [category, setCategory] = useState<Category>('all');
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');

  // Debounce typing so each keystroke doesn't use up API quota.
  useEffect(() => {
    const id = setTimeout(() => setSearch(input.trim()), 500);
    return () => clearTimeout(id);
  }, [input]);

  const { articles, hasMore, loading, error, updatedAt, refresh, loadMore } = useNews(category, search);
  const { saved, toggle, isSaved } = useSaved();
  const [showSaved, setShowSaved] = useState(false);
  const [open, setOpen] = useState<Article | null>(null);
  const list = showSaved
    ? saved.filter((a) => a.title.toLowerCase().includes(input.trim().toLowerCase()))
    : articles;
  const heroes = showSaved ? [] : list.slice(0, 3);
  const rest = list.slice(heroes.length);
  const busy = loading && !showSaved;

  const card = (a: Article, hero = false) => (
    <ArticleCard key={a.id} article={a} hero={hero} saved={isSaved(a.id)} onSave={toggle} onOpen={setOpen} />
  );

  return (
    <div>
      <nav aria-label="Categories">
        {TABS.map((tab) => (
          <button key={tab.id} aria-pressed={!showSaved && category === tab.id}
            onClick={() => { setShowSaved(false); setCategory(tab.id); }}>
            {tab.label}
          </button>
        ))}
        <button aria-pressed={showSaved} onClick={() => setShowSaved(true)}>Saved ({saved.length})</button>
        <input type="search" value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Search stories" aria-label="Search stories" />
      </nav>

      <main aria-busy={busy}>
        {!showSaved && (
          <div className="status">
            <span role="status">
              {loading ? 'Loading stories…' : updatedAt && `Updated at ${updatedAt.toLocaleTimeString()}`}
            </span>
            <button onClick={refresh} disabled={loading}>Refresh</button>
          </div>
        )}
        {!showSaved && error && <p className="error" role="alert">{error}</p>}
        {!busy && !list.length && (showSaved || !error) && (
          <p className="empty">
            {showSaved ? 'No saved stories to show. Press Save on any story to keep it here.' : 'No stories found. Try a different search.'}
          </p>
        )}
        {heroes.length > 0 && <section className="heroes">{heroes.map((a) => card(a, true))}</section>}
        <section className="grid">
          {rest.map((a) => card(a))}
          {busy && Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton" />)}
        </section>
        {!showSaved && hasMore && list.length > 0 && (
          <button className="more" onClick={loadMore} disabled={loading}>Load more stories</button>
        )}
      </main>

      {open && (
        <QuickView article={open} saved={isSaved(open.id)} onSave={toggle} onClose={() => setOpen(null)} />
      )}

    </div>
  );
}
