import { ApiError } from "../utils/ApiError.js";

// Must run AFTER verifyJWT, which puts the logged-in user on req.user.
export const verifyAdmin = (req, _res, next) => {
  if (req.user?.role !== "ADMIN") {
    return next(new ApiError(403, "Forbidden: You are not authorized to perform this action."));
  }
  next();
};
