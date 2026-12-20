import { Router } from "express";
import {
  getUserCart,
  addItemToCart,
  updateCartItemQuantity,
  removeItemFromCart,
} from "../controllers/cart.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validateBody, validateObjectId } from "../middlewares/validate.middleware.js";
import { addToCartSchema, updateCartSchema } from "../validators/schemas.js";

const router = Router();

// All cart routes need a logged-in user.
router.use(verifyJWT);

router.route("/").get(getUserCart).post(validateBody(addToCartSchema), addItemToCart);
router.route("/item").patch(validateBody(updateCartSchema), updateCartItemQuantity);
router.route("/item/:productId").delete(validateObjectId("productId"), removeItemFromCart);

export default router;
