import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Product } from "../models/product.model.js";
import { Category } from "../models/category.model.js";
import { isAiEnabled, aiParseSearch, aiCompleteLook } from "../services/ai.service.js";
import { parseSearchQuery } from "../services/searchParser.js";
import { buildProductFilter, listProducts } from "../services/productQuery.js";
import { fallbackLook, genderFits } from "../services/recommend.js";

const getStatus = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, { enabled: isAiEnabled() }, "AI status"));
});

// POST /ai/search  { query: "black party wear for men under 3000" }
const smartSearch = asyncHandler(async (req, res) => {
  const { query } = req.body;
  const categories = await Category.find({}).select("name slug").lean();

  // 1. Understand the sentence (AI first, simple rules if AI is off or fails).
  let parsed;
  let usedAi = false;
  if (isAiEnabled()) {
    try {
      parsed = await aiParseSearch(query, categories);
      usedAi = true;
    } catch (error) {
      console.warn("[ai-search] falling back to rules:", error.message);
    }
  }
  if (!parsed) parsed = parseSearchQuery(query, categories);

  const category = categories.find((c) => c.slug === parsed.category) || null;
  const filters = {
    keywords: parsed.keywords || [],
    categoryId: category?._id || null,
    gender: parsed.gender || null,
    minPrice: parsed.minPrice ?? undefined,
    maxPrice: parsed.maxPrice ?? undefined,
    colors: parsed.colors || [],
  };

  // 2. Search. If nothing matches, loosen the filters step by step.
  const attempts = [
    filters,
    { ...filters, keywords: [] },
    { ...filters, keywords: [], colors: [] },
    { ...filters, keywords: [], colors: [], categoryId: null },
  ];
  let result = { products: [], total: 0 };
  let relaxed = false;
  for (let i = 0; i < attempts.length; i++) {
    result = await listProducts({ filter: buildProductFilter(attempts[i]), limit: 24 });
    if (result.total > 0) {
      relaxed = i > 0;
      break;
    }
  }

  const applied = {
    keywords: filters.keywords,
    category: category ? { name: category.name, slug: category.slug } : null,
    gender: filters.gender,
    minPrice: filters.minPrice ?? null,
    maxPrice: filters.maxPrice ?? null,
    colors: filters.colors,
  };

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        products: result.products,
        total: result.total,
        filters: applied,
        summary: parsed.summary || "",
        relaxed,
        usedAi,
      },
      "Search complete"
    )
  );
});

// GET /ai/complete-look/:productId
const completeTheLook = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId).populate("category", "name slug").lean();
  if (!product) throw new ApiError(404, "Product not found");

  const candidates = (
    await Product.find({ _id: { $ne: product._id }, stock: { $gt: 0 } })
      .populate("category", "name slug")
      .limit(80)
      .lean()
  ).filter(
    (p) =>
      String(p.type).toLowerCase() !== String(product.type).toLowerCase() &&
      genderFits(p.gender, product.gender === "Unisex" ? null : product.gender)
  );

  const byId = new Map(candidates.map((p) => [String(p._id), p]));
  let items = [];
  let stylingTip = "";
  let usedAi = false;

  if (isAiEnabled() && candidates.length) {
    try {
      const result = await aiCompleteLook(product, candidates.slice(0, 40));
      items = result.picks.map((pick) => ({ product: byId.get(pick.id), reason: pick.reason }));
      stylingTip = result.stylingTip;
      usedAi = items.length > 0;
    } catch (error) {
      console.warn("[complete-look] falling back:", error.message);
    }
  }
  if (!items.length) items = fallbackLook(product, candidates);

  return res
    .status(200)
    .json(new ApiResponse(200, { items, stylingTip, usedAi }, "Complete the look suggestions"));
});

export { getStatus, smartSearch, completeTheLook };
