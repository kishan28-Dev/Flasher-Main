import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Product } from "../models/product.model.js";
import { Category } from "../models/category.model.js";
import { uploadOnCloudinary, deleteFromCloudinary, isCloudinaryConfigured } from "../utils/cloudinary.js";
import { buildProductFilter, findCategoryIdBySlug, listProducts } from "../services/productQuery.js";
import { clearLookCache } from "../services/ai.service.js";

// Uses an uploaded file if there is one, otherwise a pasted image URL.
async function resolveProductImage(req, imageUrl) {
  if (req.file?.path) {
    if (!isCloudinaryConfigured()) {
      throw new ApiError(503, "Image uploads need Cloudinary keys. Paste an image URL instead.");
    }
    const uploaded = await uploadOnCloudinary(req.file.path);
    if (!uploaded) throw new ApiError(500, "Failed to upload product image");
    return { public_id: uploaded.public_id, url: uploaded.secure_url };
  }
  if (imageUrl) {
    return { public_id: `external/${Date.now()}`, url: imageUrl };
  }
  return null;
}

async function assertCategoryExists(categoryId) {
  if (!(await Category.exists({ _id: categoryId }))) {
    throw new ApiError(400, "Category does not exist");
  }
}

const createProduct = asyncHandler(async (req, res) => {
  const { imageUrl, ...fields } = req.body;

  await assertCategoryExists(fields.category);

  const productImage = await resolveProductImage(req, imageUrl);
  if (!productImage) throw new ApiError(400, "Product image is required (upload a file or paste an image URL)");

  const product = await Product.create({ ...fields, productImage, owner: req.user._id });
  clearLookCache();

  return res.status(201).json(new ApiResponse(201, product, "Product created successfully"));
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId).populate("category", "name slug");
  if (!product) throw new ApiError(404, "Product not found");

  return res.status(200).json(new ApiResponse(200, product, "Product fetched successfully"));
});

// GET /products/style/:styleSlug  (e.g. /style/streetwear)
const getProductsByCategory = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.styleSlug.toLowerCase() });

  // A menu link for a style we do not stock yet is not an error: show an empty page.
  if (!category) {
    return res
      .status(200)
      .json(new ApiResponse(200, { category: null, products: [] }, "No products in this style yet"));
  }

  const filter = buildProductFilter({ categoryId: category._id, gender: req.query.gender });
  const { products } = await listProducts({ filter, sort: req.query.sort, limit: 60 });

  return res
    .status(200)
    .json(new ApiResponse(200, { category, products }, "Products for category fetched successfully"));
});

// GET /products?search=&category=&gender=&minPrice=&maxPrice=&trending=true&sort=&page=&limit=
// ("keyword" also works, for older links.)
// Only these known filters are used. The old code passed the whole query string into
// MongoDB, so someone could send their own database operators in the URL.
const getAllProducts = asyncHandler(async (req, res) => {
  const { category, gender, minPrice, maxPrice, trending, sort, page, limit } = req.query;
  const search = req.query.search || req.query.keyword;

  const categoryId = category ? await findCategoryIdBySlug(category) : null;
  if (category && !categoryId) {
    return res
      .status(200)
      .json(new ApiResponse(200, { products: [], total: 0, productCount: 0, page: 1, totalPages: 1 }, "No products found"));
  }

  const filter = buildProductFilter({
    keywords: search ? String(search).split(/\s+/) : [],
    categoryId,
    gender,
    minPrice,
    maxPrice,
    trending: trending === "true",
  });

  const result = await listProducts({ filter, sort, page, limit });
  // productCount now counts only the matching products (it used to count everything).
  return res
    .status(200)
    .json(new ApiResponse(200, { ...result, productCount: result.total }, "Products fetched successfully"));
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new ApiError(404, "Product not found");

  const { imageUrl, ...fields } = req.body;
  if (fields.category) await assertCategoryExists(fields.category);

  // Only change the fields that were actually sent.
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) product[key] = value;
  }

  const newImage = await resolveProductImage(req, imageUrl);
  const oldPublicId = newImage ? product.productImage?.public_id : null;
  if (newImage) product.productImage = newImage;

  await product.save();
  await deleteFromCloudinary(oldPublicId);
  clearLookCache();

  return res.status(200).json(new ApiResponse(200, product, "Product updated successfully"));
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.productId);
  if (!product) throw new ApiError(404, "Product not found");

  await deleteFromCloudinary(product.productImage?.public_id);
  clearLookCache();

  return res.status(200).json(new ApiResponse(200, {}, "Product deleted successfully"));
});

export { createProduct, getProductById, getProductsByCategory, getAllProducts, updateProduct, deleteProduct };
