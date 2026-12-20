import { Router } from "express";
import { createCategory, getAllCategories, deleteCategory } from "../controllers/category.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { verifyAdmin } from "../middlewares/admin.middleware.js";
import { validateBody, validateObjectId } from "../middlewares/validate.middleware.js";
import { categorySchema } from "../validators/schemas.js";

const router = Router();

router.route("/").get(getAllCategories);
router.route("/create").post(verifyJWT, verifyAdmin, validateBody(categorySchema), createCategory);
router.route("/:categoryId").delete(verifyJWT, verifyAdmin, validateObjectId("categoryId"), deleteCategory);

export default router;
