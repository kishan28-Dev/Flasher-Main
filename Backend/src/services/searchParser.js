// Rule-based reading of a search sentence, with NO AI.
// Used when the AI is off or fails, and as a safety net for what the AI returns.

export const KNOWN_COLORS = [
  "black", "white", "grey", "gray", "red", "maroon", "pink", "magenta", "purple", "blue", "navy",
  "teal", "green", "olive", "yellow", "mustard", "orange", "brown", "beige", "cream", "khaki",
  "gold", "silver", "ivory", "charcoal", "camel", "tan", "burgundy", "lavender", "peach",
];

const GENDER_WORDS = {
  Men: ["men", "man", "mens", "men's", "male", "boy", "boys", "gents", "ladka", "ladke"],
  Women: ["women", "woman", "womens", "women's", "female", "girl", "girls", "ladies", "lady", "ladki"],
  Kids: ["kid", "kids", "child", "children", "baby", "bachcha", "bacche"],
};

const STOP_WORDS = new Set([
  "a", "an", "the", "for", "to", "of", "and", "or", "with", "in", "on", "me", "my", "i", "want",
  "need", "show", "some", "something", "under", "below", "above", "over", "less", "than", "more",
  "rs", "inr", "rupees", "price", "budget", "within", "around", "like", "looking", "find", "get",
  "kuch", "ke", "liye", "ka", "ki", "chahiye", "andar", "se", "kam", "jyada", "zyada", "wala",
  "wali", "please", "good", "nice", "best", "cheap", "item", "items", "clothes", "outfit",
]);

function findPrices(text) {
  const result = {};
  const number = "(?:rs\\.?|₹|inr)?\\s*(\\d[\\d,]*)\\s*(k)?";
  const read = (match) => {
    const value = Number(match[1].replace(/,/g, ""));
    return match[2] ? value * 1000 : value;
  };

  const between = text.match(new RegExp(`(?:between|from)\\s+${number}\\s+(?:and|to|-)\\s+${number}`, "i"));
  if (between) {
    const low = Number(between[1].replace(/,/g, "")) * (between[2] ? 1000 : 1);
    const high = Number(between[3].replace(/,/g, "")) * (between[4] ? 1000 : 1);
    return { minPrice: Math.min(low, high), maxPrice: Math.max(low, high) };
  }

  const under =
    text.match(new RegExp(`(?:under|below|less than|within|upto|up to|max|budget)\\s+${number}`, "i")) ||
    text.match(new RegExp(`${number}\\s+(?:ke andar|se kam|tak)`, "i"));
  if (under) result.maxPrice = read(under);

  const above =
    text.match(new RegExp(`(?:above|over|more than|min|at least)\\s+${number}`, "i")) ||
    text.match(new RegExp(`${number}\\s+(?:se zyada|se jyada|se upar)`, "i"));
  if (above) result.minPrice = read(above);

  return result;
}

/**
 * Reads a sentence like "black streetwear for men under 3000".
 * categories: [{ name, slug }] from the database.
 */
export function parseSearchQuery(query, categories = []) {
  const text = String(query || "").toLowerCase();
  const words = text.match(/[a-z']+/g) || [];

  let gender = null;
  for (const [value, list] of Object.entries(GENDER_WORDS)) {
    if (words.some((word) => list.includes(word))) {
      gender = value;
      break;
    }
  }

  const colors = KNOWN_COLORS.filter((color) => words.includes(color));

  let category = null;
  for (const cat of categories) {
    const nameWords = cat.name.toLowerCase().split(/[\s-]+/);
    const slugWords = cat.slug.toLowerCase().split("-");
    if (text.includes(cat.name.toLowerCase()) || text.includes(cat.slug.replace(/-/g, " ")) ||
        (nameWords.length === 1 && words.includes(nameWords[0])) ||
        (slugWords.length === 1 && words.includes(slugWords[0]))) {
      category = cat.slug;
      break;
    }
  }

  const used = new Set([
    ...colors,
    ...Object.values(GENDER_WORDS).flat(),
    ...(category ? category.split("-") : []),
  ]);
  const keywords = [
    ...new Set(words.filter((word) => word.length > 2 && !STOP_WORDS.has(word) && !used.has(word))),
  ].slice(0, 6);

  return { keywords, category, gender, colors, ...findPrices(text) };
}
