import { Router } from "express";
import {
  createOrUpdateProductReview,
  getProductReviews,
  deleteReview,
} from "../controllers/review.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validateBody, validateObjectId } from "../middlewares/validate.middleware.js";
import { reviewSchema } from "../validators/schemas.js";

const router = Router();

// Public: everyone can read reviews.
router.route("/product/:productId").get(validateObjectId("productId"), getProductReviews);

// Logged-in users only.
router.route("/").post(verifyJWT, validateBody(reviewSchema), createOrUpdateProductReview);
router.route("/:reviewId").delete(verifyJWT, validateObjectId("reviewId"), deleteReview);

export default router;
