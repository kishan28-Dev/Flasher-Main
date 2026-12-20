import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Product } from "../models/product.model.js";
import { isAiEnabled, aiAnalyzePhoto } from "../services/ai.service.js";
import { rankByColors } from "../services/recommend.js";

// POST /jarvis/analyze  (multipart form: photo, gender?)
const analyzeUserPhoto = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) throw new ApiError(400, "Please upload a photo (JPG, PNG or WEBP, max 4 MB).");
  if (!isAiEnabled()) throw new ApiError(503, "JARVIS needs the AI key (GEMINI_API_KEY) on the server.");

  // The photo stays in memory for this request only. It is never saved.
  const analysis = await aiAnalyzePhoto(req.file.buffer, req.file.mimetype);

  if (!analysis.isPerson || !analysis.skinTone) {
    throw new ApiError(422, "I could not see a person clearly. Try a well-lit photo of your face.");
  }

  // New: pick products from our own store in the recommended colours.
  const gender = ["Men", "Women", "Kids"].includes(req.body?.gender) ? req.body.gender : null;
  const products = await Product.find({ stock: { $gt: 0 } }).populate("category", "name slug").lean();
  const recommendedProducts = rankByColors(products, analysis.recommendedColors, { gender, limit: 8 });

  return res
    .status(200)
    .json(new ApiResponse(200, { ...analysis, recommendedProducts }, "Analysis complete."));
});

export { analyzeUserPhoto };
