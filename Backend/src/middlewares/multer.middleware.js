import multer from "multer";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { ApiError } from "../utils/ApiError.js";

const tempDir = "./public/temp";
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

function imageOnly(req, file, cb) {
  if (IMAGE_TYPES.includes(file.mimetype)) return cb(null, true);
  cb(new ApiError(400, "Only JPG, PNG or WEBP images are allowed"));
}

// Saved to disk first, then sent to Cloudinary (product images, avatars).
const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, tempDir),
  // A random name, so two uploads called "photo.jpg" never overwrite each other.
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, "");
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`);
  },
});

export const upload = multer({
  storage: diskStorage,
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
  fileFilter: imageOnly,
});

// Kept in memory only and never saved (JARVIS photos).
export const uploadToMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 },
  fileFilter: imageOnly,
});
