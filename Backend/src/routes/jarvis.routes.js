import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { uploadToMemory } from "../middlewares/multer.middleware.js";
import { aiLimiter } from "../middlewares/rateLimit.middleware.js";
import { analyzeUserPhoto } from "../controllers/jarvis.controller.js";

const router = Router();

// JARVIS needs a login and is rate limited, because every analysis costs an AI call.
router.route("/analyze").post(verifyJWT, aiLimiter, uploadToMemory.single("photo"), analyzeUserPhoto);

export default router;
