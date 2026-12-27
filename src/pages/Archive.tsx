import { useState } from 'react';
import { Status, Stories } from '../components/Stories';
import { search, useAsync } from '../lib/guardian';
import { isoDay } from '../lib/utils';

export default function Archive() {
  const today = isoDay(new Date());
  const [date, setDate] = useState(`${Number(today.slice(0, 4)) - 10}${today.slice(4)}`);
  const [cars, setCars] = useState(false);
  const { data, error } = useAsync(
    (signal) => search({
      ...(cars ? { tag: 'technology/motoring' } : { section: 'fashion' }),
      'from-date': date, 'to-date': date, 'page-size': '30',
    }, signal),
    `${date}|${cars}`,
  );

  return (
    <main>
      <h2>On this day</h2>
      <div className="chips">
        <input type="date" aria-label="Date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} />
        <button aria-pressed={!cars} onClick={() => setCars(false)}>Fashion</button>
        <button aria-pressed={cars} onClick={() => setCars(true)}>Motoring</button>
      </div>
      <Status data={data} error={error} />
      {data && <Stories items={data.results} />}
    </main>
  );
}
