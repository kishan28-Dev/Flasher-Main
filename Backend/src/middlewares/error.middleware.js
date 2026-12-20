import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Turns every error into the same JSON shape: { success, statusCode, message, errors, data }.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    if (err.name === "CastError" && err.kind === "ObjectId") {
      error = new ApiError(400, `Invalid id: ${err.path}`);
    } else if (err.code === 11000) {
      const field = Object.keys(err.keyValue || {}).join(", ") || "value";
      error = new ApiError(409, `This ${field} is already taken`);
    } else if (err.name === "ValidationError") {
      const message = Object.values(err.errors).map((val) => val.message).join(", ");
      error = new ApiError(400, message);
    } else if (err instanceof multer.MulterError) {
      const message = err.code === "LIMIT_FILE_SIZE" ? "File is too large" : err.message;
      error = new ApiError(400, message);
    } else if (err.type === "entity.too.large") {
      error = new ApiError(413, "Request body is too large");
    } else if (err.type === "entity.parse.failed") {
      error = new ApiError(400, "Request body is not valid JSON");
    } else {
      const statusCode = err.statusCode || err.status || 500;
      error = new ApiError(statusCode, statusCode === 500 ? "Internal Server Error" : err.message);
      error.stack = err.stack;
    }
  }

  if (error.statusCode >= 500) console.error(err);

  // Build the response by hand so the stack trace is never sent in production.
  return res.status(error.statusCode).json({
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    errors: error.errors || [],
    data: null,
    ...(process.env.NODE_ENV === "development" ? { stack: error.stack } : {}),
  });
};

export { errorHandler, notFoundHandler };
