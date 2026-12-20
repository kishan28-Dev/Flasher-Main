import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";

function readToken(req) {
  const header = req.header("Authorization");
  if (header?.startsWith("Bearer ")) return header.slice(7);
  return req.cookies?.accessToken;
}

export const verifyJWT = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (!token) throw new ApiError(401, "Unauthorized request");

  let decodedToken;
  try {
    decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired access token");
  }

  const user = await User.findById(decodedToken?._id).select("-password -refreshToken");
  if (!user) throw new ApiError(401, "Invalid access token");

  req.user = user;
  next();
});
