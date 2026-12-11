import { Restaurant } from "../database/types";

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // é -> e
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function editDistance(a: string, b: string) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);

  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(prev[j] + 1, current[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = current;
  }
  return prev[b.length];
}

/** Lower score = better match. Returns null when it is not a match at all. */
function scoreText(query: string, text: string): number | null {
  const q = normalize(query);
  const t = normalize(text);
  if (!q || !t) return null;

  if (t === q) return 0;
  if (t.startsWith(q)) return 1;
  if (t.includes(q)) return 2;

  const allowed = q.length <= 3 ? 0 : q.length <= 6 ? 1 : 2;
  if (allowed === 0) return null;

  // Compare against every word and against the start of the full name,
  // so "cheezus", "chezious" or "BROADWAY pizzza" still find their restaurant.
  const words = t.split(" ");
  let best = Infinity;

  for (const word of words) {
    best = Math.min(best, editDistance(q, word));
    best = Math.min(best, editDistance(q, word.slice(0, q.length)));
  }
  best = Math.min(best, editDistance(q, t.slice(0, q.length)));
  best = Math.min(best, editDistance(q.replace(/ /g, ""), t.replace(/ /g, "")));

  return best <= allowed ? 3 + best : null;
}

/** Ranked restaurant suggestions for a (possibly misspelled) search text. */
export function suggestRestaurants(
  query: string,
  list: Restaurant[],
  limit = 6,
): Restaurant[] {
  if (!normalize(query)) return [];

  return list
    .map((item) => {
      const nameScore = scoreText(query, item.name);
      const categoryScore = scoreText(query, item.category);
      const scores = [
        nameScore,
        categoryScore === null ? null : categoryScore + 2,
      ].filter((s): s is number => s !== null);

      return { item, score: scores.length ? Math.min(...scores) : null };
    })
    .filter((entry): entry is { item: Restaurant; score: number } => entry.score !== null)
    .sort((a, b) => a.score - b.score || a.item.name.localeCompare(b.item.name))
    .slice(0, limit)
    .map((entry) => entry.item);
}

export const matchesQuery = (query: string, item: Restaurant) =>
  suggestRestaurants(query, [item], 1).length > 0;
