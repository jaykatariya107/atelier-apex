import { describe, expect, it } from 'vitest';
import { countTags, monthRanges } from './utils';

describe('monthRanges', () => {
  it('returns complete months across a year boundary', () => {
    const r = monthRanges(2, new Date('2026-01-15T00:00:00Z'));
    expect(r.map((m) => [m.from, m.to])).toEqual([
      ['2025-11-01', '2025-11-30'],
      ['2025-12-01', '2025-12-31'],
    ]);
  });
});

describe('countTags', () => {
  it('counts and ranks tags', () => {
    const a = { id: 'a', webTitle: 'A' };
    const b = { id: 'b', webTitle: 'B' };
    expect(countTags([{ tags: [b, a] }, { tags: [a] }, {}]).map((t) => [t.id, t.count])).toEqual([
      ['a', 2],
      ['b', 1],
    ]);
  });
});
