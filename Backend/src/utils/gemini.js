// File: Backend/src/utils/gemini.js

import { GoogleGenerativeAI } from "@google/generative-ai";
import { ApiError } from "./ApiError.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Function to convert a buffer to a base64 string
const fileToGenerativePart = (buffer, mimeType) => {
  return {
    inlineData: {
      data: buffer.toString("base64"),
      mimeType,
    },
  };
};

const analyzeImageWithGemini = async (imageBuffer, mimeType) => {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

  const imagePart = fileToGenerativePart(imageBuffer, mimeType);

  const prompt = `
    Analyze the skin tone from this user's photo. The photo may not be perfect, so make your best guess.
    Based on the detected skin tone, recommend a palette of 4 flattering clothing colors.
    Provide your response as a JSON object ONLY, with no other text or markdown formatting.
    The JSON object should have this exact structure:
    {
      "skinTone": {
        "name": "A descriptive name for the skin tone (e.g., 'Warm Ivory', 'Cool Deep Brown')",
        "hex": "#RRGGBB hex code representing the approximate skin tone"
      },
      "recommendedColors": [
        { "name": "Color Name 1", "hex": "#RRGGBB" },
        { "name": "Color Name 2", "hex": "#RRGGBB" },
        { "name": "Color Name 3", "hex": "#RRGGBB" },
        { "name": "Color Name 4", "hex": "#RRGGBB" }
      ]
    }
  `;

  try {
    const result = await model.generateContent([prompt, imagePart]);
    const response = result.response;
    const text = response.text();
    
    // Clean the text to ensure it's valid JSON
    const jsonString = text.replace(/```json/g, "").replace(/```/g, "").trim();
    
    return JSON.parse(jsonString);

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new ApiError(500, "Failed to analyze image with AI service.");
  }
};

export { analyzeImageWithGemini };