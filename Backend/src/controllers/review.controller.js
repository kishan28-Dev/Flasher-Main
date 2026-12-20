import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Review } from "../models/review.model.js";
import { Product } from "../models/product.model.js";
import { Order } from "../models/order.model.js";

// Recalculates a product's average rating from its reviews.
async function refreshProductRating(productId) {
  const reviews = await Review.find({ product: productId }).select("rating").lean();
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  await Product.updateOne(
    { _id: productId },
    {
      $set: {
        ratings: reviews.length ? Math.round((total / reviews.length) * 10) / 10 : 0,
        numOfReviews: reviews.length,
      },
    }
  );
}

// POST /reviews  { productId, rating, comment }
const createOrUpdateProductReview = asyncHandler(async (req, res) => {
  const { rating, comment, productId } = req.body; // already checked by the validator
  const userId = req.user._id;

  const product = await Product.findById(productId).select("_id");
  if (!product) throw new ApiError(404, "Product not found");

  // Only people who bought and received the product can review it.
  const hasPurchased = await Order.exists({
    owner: userId,
    "orderItems.product": productId,
    orderStatus: "Delivered",
  });
  if (!hasPurchased) {
    throw new ApiError(403, "You can only review products you have purchased and received.");
  }

  // One review per user per product: update it if it exists, create it if not.
  const review = await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { $set: { rating, comment } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  await refreshProductRating(product._id);

  return res.status(200).json(new ApiResponse(200, review, "Review submitted successfully"));
});

// GET /reviews/product/:productId
const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate("user", "fullName avatar")
    .sort({ createdAt: -1 });

  return res.status(200).json(new ApiResponse(200, reviews, "Reviews fetched successfully"));
});

// DELETE /reviews/:reviewId  (owner of the review, or an admin)
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.reviewId);
  if (!review) throw new ApiError(404, "Review not found");

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
    throw new ApiError(403, "You are not authorized to delete this review");
  }

  await review.deleteOne();
  // The old code crashed here if the product had been deleted in the meantime.
  await refreshProductRating(review.product);

  return res.status(200).json(new ApiResponse(200, {}, "Review deleted successfully"));
});

export { createOrUpdateProductReview, getProductReviews, deleteReview };
