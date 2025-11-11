// File: Backend/src/controllers/jarvis.controller.js

import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { analyzeImageWithGemini } from "../utils/gemini.js";

const analyzeUserPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "No photo was uploaded.");
  }

  const imageBuffer = req.file.buffer;
  const mimeType = req.file.mimetype;

  const analysisResult = await analyzeImageWithGemini(imageBuffer, mimeType);

  if (!analysisResult) {
    throw new ApiError(500, "AI analysis failed to produce a result.");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, analysisResult, "Analysis complete."));
});

export { analyzeUserPhoto };