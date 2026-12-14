// Fuzzy product search: exact matches rank first, then related ones.
// Handles plural/singular ("hoodies" -> "hoodie"), prefixes, and small
// spelling mistakes ("hodie" -> "hoodie") via Levenshtein distance.

export type SearchableProduct = {
  name: string;
  category: string;
  description: string;
  variants?: { color: string }[];
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function tokens(text: string): string[] {
  const normalized = normalize(text);
  return normalized ? normalized.split(" ") : [];
}

/**
 * Crude singular forms so "hoodies"/"hoodie" and "colors"/"color" match.
 * "hoodies" is hoodie+s but "babies" is baby+ies, so both readings count.
 */
function stems(word: string): string[] {
  const forms = new Set([word]);
  if (word.length > 4 && word.endsWith("ies")) {
    forms.add(`${word.slice(0, -3)}y`);
    forms.add(`${word.slice(0, -3)}ie`);
  }
  if (word.length > 3 && word.endsWith("es")) forms.add(word.slice(0, -2));
  if (word.length > 3 && word.endsWith("s")) forms.add(word.slice(0, -1));
  return [...forms];
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const rows = a.length + 1;
  const cols = b.length + 1;
  let prev = Array.from({ length: cols }, (_, j) => j);
  for (let i = 1; i < rows; i++) {
    const curr = [i];
    for (let j = 1; j < cols; j++) {
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    prev = curr;
  }
  return prev[cols - 1];
}

/** How well one query word matches one product word. 0 = no match. */
function wordScore(queryWord: string, word: string): number {
  if (queryWord === word) return 100;
  const qStems = stems(queryWord);
  const wStems = stems(word);
  if (qStems.some((q) => wStems.includes(q))) return 90;
  if (queryWord.length >= 3 && word.startsWith(queryWord)) return 70;
  if (word.length >= 3 && queryWord.startsWith(word)) return 65;
  let best = 0;
  for (const qStem of qStems) {
    for (const wStem of wStems) {
      if (qStem.length >= 3 && wStem.startsWith(qStem)) best = Math.max(best, 60);
      const allowed =
        Math.max(qStem.length, wStem.length) >= 7 ? 2 : qStem.length >= 4 ? 1 : 0;
      if (allowed > 0) {
        const distance = levenshtein(qStem, wStem);
        if (distance <= allowed) best = Math.max(best, 55 - distance * 10);
      }
    }
  }
  return best;
}

/**
 * Score a product against a search query. 0 means "not related at all".
 * Name matches weigh most, then category/colour, then description.
 * Every query word must match something for multi-word queries, unless it
 * is a very short word (ignored), so nonsense searches stay empty.
 */
export function productSearchScore(
  product: SearchableProduct,
  query: string,
): number {
  const queryWords = tokens(query).filter((w) => w.length >= 2);
  if (queryWords.length === 0) return 0;

  const fields: { words: string[]; weight: number }[] = [
    { words: tokens(product.name), weight: 3 },
    { words: tokens(product.category), weight: 2 },
    {
      words: (product.variants ?? []).flatMap((v) => tokens(v.color)),
      weight: 2,
    },
    { words: tokens(product.description), weight: 1 },
  ];

  // Whole-phrase exact match in the name is the strongest signal.
  let score = normalize(product.name).includes(normalize(query)) ? 500 : 0;

  for (const queryWord of queryWords) {
    let best = 0;
    for (const field of fields) {
      for (const word of field.words) {
        const s = wordScore(queryWord, word) * field.weight;
        if (s > best) best = s;
      }
    }
    if (best === 0) return 0;
    score += best;
  }
  return score;
}

/**
 * Filter + rank products for a query: exact matches first, related after.
 * Input order (the chosen sort) is kept inside equal scores.
 */
export function fuzzySearchProducts<T extends SearchableProduct>(
  products: T[],
  query: string,
): T[] {
  return products
    .map((product, index) => ({
      product,
      index,
      score: productSearchScore(product, query),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.product);
}
