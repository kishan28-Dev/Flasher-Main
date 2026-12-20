import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";

// Checks req.body against a zod schema and replaces it with the cleaned values.
export const validateBody = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      // Friendlier text for a field that was not sent at all.
      message: /received undefined/.test(issue.message) ? "is required" : issue.message,
    }));
    const message = errors.map((e) => (e.field ? `${e.field}: ${e.message}` : e.message)).join(", ");
    return next(new ApiError(400, message, errors));
  }
  req.body = result.data;
  next();
};

// Rejects a bad MongoDB id in the URL with a clear 400 instead of a database error.
export const validateObjectId =
  (...params) =>
  (req, _res, next) => {
    for (const param of params) {
      if (!mongoose.isValidObjectId(req.params[param])) {
        return next(new ApiError(400, `Invalid ${param}`));
      }
    }
    next();
  };
