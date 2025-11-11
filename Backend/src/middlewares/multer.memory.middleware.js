// File: Backend/src/middlewares/multer.memory.middleware.js

import multer from "multer";

// Configure multer to store files in memory as Buffer objects
const storage = multer.memoryStorage();

export const uploadMemory = multer({
  storage: storage,
  // Optional: Add file size limit to prevent server overload
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit
  },
});