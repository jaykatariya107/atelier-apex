import { useEffect, useRef } from 'react';
import { timeAgo, type CardProps } from './ArticleCard';

type Props = Omit<CardProps, 'onOpen' | 'hero'> & { onClose: () => void };

export function QuickView({ article, saved, onSave, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="qv-title"
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}>
      {article.image && <img src={article.image} alt="" />}
      <div className="body">
        <h2 id="qv-title">{article.title}</h2>
        <p>{article.summary}</p>
        <p className="meta">Published {timeAgo(article.publishedAt)}</p>
        <div className="actions">
          <a className="primary" href={article.url} target="_blank" rel="noreferrer">Read full story</a>
          <button aria-pressed={saved} onClick={() => onSave(article)}>{saved ? 'Saved' : 'Save'}</button>
          <button onClick={() => ref.current?.close()}>Close</button>
        </div>
      </div>
    </dialog>
  );
}
