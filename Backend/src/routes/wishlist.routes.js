import { Router } from "express";
import { getUserWishlist, addOrRemoveFromWishlist } from "../controllers/wishlist.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { wishlistToggleSchema } from "../validators/schemas.js";

const router = Router();

// All wishlist routes need a logged-in user.
router.use(verifyJWT);

router.route("/").get(getUserWishlist);
router.route("/toggle").post(validateBody(wishlistToggleSchema), addOrRemoveFromWishlist);

export default router;
