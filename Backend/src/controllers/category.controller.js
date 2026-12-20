import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Category } from "../models/category.model.js";
import { Product } from "../models/product.model.js";

const createCategory = asyncHandler(async (req, res) => {
  const { name, slug } = req.body;

  const existingCategory = await Category.findOne({ $or: [{ name }, { slug }] });
  if (existingCategory) {
    throw new ApiError(409, "Category with this name or slug already exists");
  }

  const category = await Category.create({ name, slug });
  return res.status(201).json(new ApiResponse(201, category, "Category created successfully"));
});

const getAllCategories = asyncHandler(async (req, res) => {
  // find() returns [] (never null) when empty, so the old "if (!categories)" check never ran.
  const categories = await Category.find({}).sort({ name: 1 });
  return res.status(200).json(new ApiResponse(200, categories, "Categories fetched successfully"));
});

const deleteCategory = asyncHandler(async (req, res) => {
  const inUse = await Product.exists({ category: req.params.categoryId });
  if (inUse) throw new ApiError(400, "Move or delete the products in this category first");

  const category = await Category.findByIdAndDelete(req.params.categoryId);
  if (!category) throw new ApiError(404, "Category not found");

  return res.status(200).json(new ApiResponse(200, {}, "Category deleted"));
});

export { createCategory, getAllCategories, deleteCategory };
