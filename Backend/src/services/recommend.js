// Simple, AI-free helpers for picking products. Kept separate so they can be tested.

const words = (text) => String(text || "").toLowerCase().split(/[^a-z]+/).filter(Boolean);

// How well a product's colours match a list of colour names ("olive green" matches "olive").
export function colorScore(productColors = [], wantedColors = []) {
  const wanted = new Set(wantedColors.flatMap((c) => words(c?.name ?? c)));
  let score = 0;
  for (const color of productColors) {
    if (words(color).some((w) => wanted.has(w))) score += 1;
  }
  return score;
}

export const genderFits = (productGender, gender) =>
  !gender || productGender === "Unisex" || productGender === gender;

// Products in the shopper's best colours, best matches first.
export function rankByColors(products, bestColors, { gender, limit = 8 } = {}) {
  return products
    .filter((p) => genderFits(p.gender, gender))
    .map((product) => ({ product, score: colorScore(product.colors, bestColors) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || Number(b.product.trending) - Number(a.product.trending))
    .slice(0, limit)
    .map((entry) => entry.product);
}

// Without AI: pick items of other types, same gender, same style first.
export function fallbackLook(main, candidates, limit = 3) {
  const mainCategory = String(main.category?._id || main.category);
  const chosen = [];
  const usedTypes = new Set([String(main.type).toLowerCase()]);

  const sorted = [...candidates].sort((a, b) => {
    const sameA = String(a.category?._id || a.category) === mainCategory ? 1 : 0;
    const sameB = String(b.category?._id || b.category) === mainCategory ? 1 : 0;
    return sameB - sameA;
  });

  for (const product of sorted) {
    const type = String(product.type).toLowerCase();
    if (usedTypes.has(type) || !genderFits(product.gender, main.gender === "Unisex" ? null : main.gender)) continue;
    usedTypes.add(type);
    chosen.push({ product, reason: `A ${type.toLowerCase()} that pairs well with this piece.` });
    if (chosen.length === limit) break;
  }
  return chosen;
}
