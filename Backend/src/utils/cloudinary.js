import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

let configured = false;

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function ensureConfig() {
  if (configured) return;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
}

export function removeLocalFile(localFilePath) {
  if (!localFilePath) return;
  fs.promises.unlink(localFilePath).catch(() => {});
}

// Uploads a temp file and always deletes the local copy afterwards.
// Returns null if Cloudinary is not set up or the upload fails.
const uploadOnCloudinary = async (localFilePath) => {
  if (!localFilePath) return null;
  try {
    if (!isCloudinaryConfigured()) return null;
    ensureConfig();
    return await cloudinary.uploader.upload(localFilePath, { resource_type: "image", folder: "flasher" });
  } catch (error) {
    console.error("Cloudinary upload failed:", error.message);
    return null;
  } finally {
    removeLocalFile(localFilePath);
  }
};

// Seed products use plain image links, so their public_id starts with "external/".
const deleteFromCloudinary = async (publicId) => {
  if (!publicId || publicId.startsWith("external/") || !isCloudinaryConfigured()) return;
  try {
    ensureConfig();
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary delete failed:", error.message);
  }
};

export { uploadOnCloudinary, deleteFromCloudinary };
