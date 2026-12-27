export const isoDay = (d: Date) => d.toISOString().slice(0, 10);

/** The last `count` complete calendar months, oldest first. */
export function monthRanges(count: number, now = new Date()) {
  return Array.from({ length: count }, (_, i) => {
    const y = now.getUTCFullYear();
    const m = now.getUTCMonth() - count + i;
    const from = new Date(Date.UTC(y, m, 1));
    return {
      label: from.toLocaleString('en', { month: 'short', year: '2-digit', timeZone: 'UTC' }),
      from: isoDay(from),
      to: isoDay(new Date(Date.UTC(y, m + 1, 0))),
    };
  });
}

export function countTags(items: { tags?: { id: string; webTitle: string }[] }[], limit = 20) {
  const counts = new Map<string, { id: string; name: string; count: number }>();
  for (const tag of items.flatMap((i) => i.tags ?? [])) {
    const entry = counts.get(tag.id) ?? { id: tag.id, name: tag.webTitle, count: 0 };
    entry.count += 1;
    counts.set(tag.id, entry);
  }
  return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}
