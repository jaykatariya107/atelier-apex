import type { Article } from '../types';

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

export function timeAgo(iso: string) {
  const minutes = Math.round((Date.parse(iso) - Date.now()) / 60000);
  if (minutes > -60) return relative.format(minutes, 'minute');
  if (minutes > -1440) return relative.format(Math.round(minutes / 60), 'hour');
  return relative.format(Math.round(minutes / 1440), 'day');
}

export interface CardProps {
  article: Article;
  saved: boolean;
  onSave: (a: Article) => void;
  onOpen: (a: Article) => void;
  hero?: boolean;
}

export function ArticleCard({ article, saved, onSave, onOpen, hero }: CardProps) {
  // Ask for a sharper image for large tiles, and fall back if that size is missing.
  const src = hero ? article.image?.replace(/\/500\.jpg$/, '/1000.jpg') : article.image;

  return (
    <article className={hero ? 'card hero' : 'card'}>
      <div className="media">
        {src && (
          <img src={src} alt="" loading={hero ? 'eager' : 'lazy'}
            onError={(e) => { if (e.currentTarget.src !== article.image) e.currentTarget.src = article.image!; }} />
        )}
      </div>
      <div className="body">
        <h2>
          <button className="title" onClick={() => onOpen(article)}>{article.title}</button>
        </h2>
        {!hero && <p>{article.summary}</p>}
        <div className="meta">
          <span>
            <b>{article.topic}</b> <time dateTime={article.publishedAt}>{timeAgo(article.publishedAt)}</time>
          </span>
          <button className="save" aria-pressed={saved} onClick={() => onSave(article)}>
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </article>
  );
}
