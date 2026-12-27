import { useState } from 'react';
import { Status, Stories } from '../components/Stories';
import { search, useAsync } from '../lib/guardian';
import { countTags } from '../lib/utils';

export default function Trends() {
  const [tag, setTag] = useState('');
  const { data, error } = useAsync(
    (signal) => search({ section: 'fashion', 'order-by': 'newest', 'page-size': '50', 'show-tags': 'keyword' }, signal),
    'trends',
  );
  const tags = data ? countTags(data.results).filter((t) => t.id !== 'fashion/fashion') : [];

  return (
    <main>
      <h2>Trending in fashion</h2>
      <p>Most used topics in the latest 50 stories. Pick one to see its stories.</p>
      <Status data={data} error={error} />
      <div className="chips">
        {tags.map((t) => (
          <button key={t.id} aria-pressed={tag === t.id} onClick={() => setTag(t.id)}>{t.name} ({t.count})</button>
        ))}
      </div>
      {data && tag && <Stories items={data.results.filter((s) => s.tags?.some((t) => t.id === tag))} />}
    </main>
  );
}
