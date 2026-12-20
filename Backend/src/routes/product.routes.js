import { Router } from "express";
import {
  createProduct,
  getProductById,
  getProductsByCategory,
  getAllProducts,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyAdmin } from "../middlewares/admin.middleware.js";
import { validateBody, validateObjectId } from "../middlewares/validate.middleware.js";
import { createProductSchema, updateProductSchema } from "../validators/schemas.js";

const router = Router();

// --- Public routes ---
router.route("/").get(getAllProducts);
router.route("/id/:productId").get(validateObjectId("productId"), getProductById);
router.route("/style/:styleSlug").get(getProductsByCategory);

// --- Admin only ---
// The image can be a file upload ("productImage") or a pasted link ("imageUrl").
router
  .route("/create")
  .post(verifyJWT, verifyAdmin, upload.single("productImage"), validateBody(createProductSchema), createProduct);

router
  .route("/:productId")
  .patch(
    verifyJWT,
    verifyAdmin,
    validateObjectId("productId"),
    upload.single("productImage"),
    validateBody(updateProductSchema),
    updateProduct
  )
  .delete(verifyJWT, verifyAdmin, validateObjectId("productId"), deleteProduct);

export default router;
