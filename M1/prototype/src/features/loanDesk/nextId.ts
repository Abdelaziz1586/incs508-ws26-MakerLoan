/** Deterministic id: highest numeric suffix among existing ids + 1 (e.g. loan-3 -> loan-4). */
export function nextId(prefix: string, existingIds: string[]): string {
  const max = existingIds.reduce((acc, id) => {
    const match = /(\d+)$/.exec(id);
    return match ? Math.max(acc, Number(match[1])) : acc;
  }, 0);
  return `${prefix}-${max + 1}`;
}
