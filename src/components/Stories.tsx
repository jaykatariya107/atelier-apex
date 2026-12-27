import type { Item } from '../lib/guardian';

export function Status({ data, error }: { data?: unknown; error?: string }) {
  if (error) return <p className="error" role="alert">{error}</p>;
  return data ? null : <p role="status">Loading…</p>;
}

export function Stories({ items }: { items: Item[] }) {
  if (!items.length) return <p>No stories found. Try another choice.</p>;
  return (
    <ol className="stories">
      {items.map((s) => (
        <li key={s.id}>
          <a href={s.webUrl} target="_blank" rel="noreferrer">{s.webTitle}</a>
          <time>{new Date(s.webPublicationDate).toLocaleDateString()}</time>
        </li>
      ))}
    </ol>
  );
}
