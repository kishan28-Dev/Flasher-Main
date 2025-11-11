// File: Backend/src/routes/jarvis.routes.js

import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
// --- CHANGE THIS IMPORT ---
import { uploadMemory } from "../middlewares/multer.memory.middleware.js";
// --- END OF CHANGE ---
import { analyzeUserPhoto } from "../controllers/jarvis.controller.js";

const router = Router();

// All Jarvis routes will be protected
router.use(verifyJWT);

router
  .route("/analyze")
  // --- CHANGE THIS MIDDLEWARE ---
  .post(uploadMemory.single("photo"), analyzeUserPhoto);
  // --- END OF CHANGE ---

export default router;