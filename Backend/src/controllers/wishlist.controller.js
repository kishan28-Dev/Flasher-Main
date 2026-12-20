import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Wishlist } from "../models/wishlist.model.js";
import { Product } from "../models/product.model.js";

async function getWishlistView(userId) {
  const wishlist = await Wishlist.findOne({ owner: userId }).populate(
    "items.product",
    "name price productImage stock"
  );
  // Drop items whose product was deleted.
  const items = (wishlist?.items || []).filter((item) => item.product);
  return { items };
}

const getUserWishlist = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, await getWishlistView(req.user._id), "Wishlist fetched successfully"));
});

const addOrRemoveFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const userId = req.user._id;

  if (!(await Product.exists({ _id: productId }))) {
    throw new ApiError(404, "Product not found");
  }

  // Try to remove it first; if nothing was removed, add it.
  // Two quick taps can no longer add the same product twice.
  const removed = await Wishlist.updateOne(
    { owner: userId, "items.product": productId },
    { $pull: { items: { product: productId } } }
  );

  let message = "Product removed from wishlist";
  if (removed.modifiedCount === 0) {
    await Wishlist.updateOne(
      { owner: userId, "items.product": { $ne: productId } },
      { $push: { items: { product: productId } } },
      { upsert: true }
    ).catch((err) => {
      // Duplicate key = the wishlist already has this product (a parallel tap). That is fine.
      if (err.code !== 11000) throw err;
    });
    message = "Product added to wishlist";
  }

  return res.status(200).json(new ApiResponse(200, await getWishlistView(userId), message));
});

export { getUserWishlist, addOrRemoveFromWishlist };
