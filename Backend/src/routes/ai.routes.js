import { Router } from "express";
import { getStatus, smartSearch, completeTheLook } from "../controllers/ai.controller.js";
import { aiLimiter } from "../middlewares/rateLimit.middleware.js";
import { validateBody, validateObjectId } from "../middlewares/validate.middleware.js";
import { aiSearchSchema } from "../validators/schemas.js";

const router = Router();

router.route("/status").get(getStatus);

// Smart search works without login, but is rate limited because AI calls cost money.
router.route("/search").post(aiLimiter, validateBody(aiSearchSchema), smartSearch);

// Results are cached per product, so this one only uses the normal API limit.
router.route("/complete-look/:productId").get(validateObjectId("productId"), completeTheLook);

export default router;
