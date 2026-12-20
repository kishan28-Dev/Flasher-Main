import { Product, GENDERS } from "../models/product.model.js";
import { Category } from "../models/category.model.js";

export const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SORTS = {
  newest: { createdAt: -1 },
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
  name: { name: 1 },
};

function toNumber(value) {
  if (value === undefined || value === null || value === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}

/**
 * Builds a MongoDB filter from simple options. Used by the normal product list
 * AND by AI search (the AI turns a sentence into these same options).
 *
 * options: { keywords: string[], categoryId, gender, minPrice, maxPrice, colors: string[], trending }
 */
export function buildProductFilter(options = {}) {
  const filter = {};
  const and = [];

  if (options.categoryId) filter.category = options.categoryId;
  if (options.gender && GENDERS.includes(options.gender)) {
    // Unisex items fit everyone, so they are included too.
    filter.gender = { $in: [options.gender, "Unisex"] };
  }
  if (options.trending) filter.trending = true;

  const minPrice = toNumber(options.minPrice);
  const maxPrice = toNumber(options.maxPrice);
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  const colors = (options.colors || []).map((c) => String(c).trim().toLowerCase()).filter(Boolean);
  if (colors.length) {
    and.push({ colors: { $in: colors.map((c) => new RegExp(escapeRegex(c), "i")) } });
  }

  // Each keyword may match the name, description, type or tags (any keyword is enough).
  const keywords = (options.keywords || []).map((k) => String(k).trim()).filter((k) => k.length >= 2);
  if (keywords.length) {
    const orList = [];
    for (const word of keywords.slice(0, 8)) {
      const regex = new RegExp(escapeRegex(word), "i");
      orList.push({ name: regex }, { description: regex }, { type: regex }, { tags: regex });
    }
    and.push({ $or: orList });
  }

  if (and.length) filter.$and = and;
  return filter;
}

export async function findCategoryIdBySlug(slug) {
  if (!slug) return null;
  const category = await Category.findOne({ slug: String(slug).toLowerCase() }).select("_id").lean();
  return category?._id || null;
}

export async function listProducts({ filter, sort = "newest", page = 1, limit = 24 }) {
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 24, 1), 60);
  const safePage = Math.max(parseInt(page, 10) || 1, 1);

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(SORTS[sort] || SORTS.newest)
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: items,
    total,
    page: safePage,
    totalPages: Math.max(Math.ceil(total / safeLimit), 1),
  };
}
