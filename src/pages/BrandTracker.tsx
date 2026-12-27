import { useState } from 'react';
import { Status } from '../components/Stories';
import { search, useAsync } from '../lib/guardian';
import { monthRanges } from '../lib/utils';

const BRANDS = ['Gucci', 'Chanel', 'Prada', 'Dior', 'Rolex', 'Ferrari', 'Porsche', 'Bentley'];
const COLORS = ['#2a9d78', '#d1495b', '#4c78c9'];
const MONTHS = monthRanges(6);

export default function BrandTracker() {
  const [picked, setPicked] = useState(['Gucci', 'Chanel']);
  const { data, error } = useAsync(async (signal) => {
    const rows: { brand: string; values: number[] }[] = [];
    for (const brand of picked) {
      const values: number[] = [];
      for (const m of MONTHS) {
        const r = await search({ q: `"${brand}"`, 'from-date': m.from, 'to-date': m.to, 'page-size': '1' }, signal);
        values.push(r.total);
      }
      rows.push({ brand, values });
    }
    return rows;
  }, picked.join());

  const toggle = (b: string) =>
    setPicked((p) => (p.includes(b) ? p.filter((x) => x !== b) : [...p, b].slice(-3)));
  const max = Math.max(1, ...(data?.flatMap((r) => r.values) ?? []));
  const x = (i: number) => 40 + i * 110;
  const y = (v: number) => 230 - (v / max) * 200;

  return (
    <main>
      <h2>Brand tracker</h2>
      <p>Stories mentioning each brand per month. Pick up to three. The first load takes a few seconds.</p>
      <div className="chips">
        {BRANDS.map((b) => (
          <button key={b} aria-pressed={picked.includes(b)} onClick={() => toggle(b)}>{b}</button>
        ))}
      </div>
      <Status data={data} error={error} />
      {data && picked.length > 0 && (
        <>
          <svg viewBox="0 0 640 260" role="img" aria-label="Monthly mentions by brand">
            <text x="4" y="20">{max}</text>
            <line x1="30" x2="610" y1="230" y2="230" stroke="currentColor" opacity=".3" />
            {MONTHS.map((m, i) => <text key={m.from} x={x(i)} y="250" textAnchor="middle">{m.label}</text>)}
            {data.map((r, n) => (
              <polyline key={r.brand} fill="none" stroke={COLORS[n]} strokeWidth="3"
                points={r.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
            ))}
          </svg>
          <div className="scroll">
            <table>
              <thead><tr><th>Brand</th>{MONTHS.map((m) => <th key={m.from}>{m.label}</th>)}</tr></thead>
              <tbody>
                {data.map((r, n) => (
                  <tr key={r.brand}>
                    <th style={{ color: COLORS[n] }}>{r.brand}</th>
                    {r.values.map((v, i) => <td key={i}>{v}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  );
}
