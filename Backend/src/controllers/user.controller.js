import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary, deleteFromCloudinary, isCloudinaryConfigured } from "../utils/cloudinary.js";

const SAFE_FIELDS = "-password -refreshToken";

function cookieOptions(maxAgeMs) {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    // "none" is needed when frontend and backend are on different domains in production.
    sameSite: isProduction ? "none" : "lax",
    maxAge: maxAgeMs,
  };
}

const ACCESS_COOKIE_MS = 24 * 60 * 60 * 1000; // 1 day
const REFRESH_COOKIE_MS = 10 * 24 * 60 * 60 * 1000; // 10 days

function sendAuthCookies(res, { accessToken, refreshToken }) {
  return res
    .cookie("accessToken", accessToken, cookieOptions(ACCESS_COOKIE_MS))
    .cookie("refreshToken", refreshToken, cookieOptions(REFRESH_COOKIE_MS));
}

const generateAccessAndRefreshTokens = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, username, password } = req.body;

  const existedUser = await User.findOne({ $or: [{ username }, { email }] });
  if (existedUser) {
    throw new ApiError(409, "User with this email or username already exists");
  }

  // Avatar is optional. If Cloudinary is not set up, we simply skip it.
  let avatar = null;
  if (req.file?.path && isCloudinaryConfigured()) {
    avatar = await uploadOnCloudinary(req.file.path);
  }

  const user = await User.create({
    fullName,
    email,
    password,
    username,
    avatar: { public_id: avatar?.public_id || "", url: avatar?.secure_url || "" },
  });

  // Log the new user in straight away.
  const tokens = await generateAccessAndRefreshTokens(user._id);
  const createdUser = await User.findById(user._id).select(SAFE_FIELDS);

  return sendAuthCookies(res.status(201), tokens).json(
    new ApiResponse(201, { user: createdUser, accessToken: tokens.accessToken }, "User registered successfully")
  );
});

const loginUser = asyncHandler(async (req, res) => {
  const { identifier, email, username, password } = req.body;

  // Only search by the fields that were actually sent.
  const login = identifier || email || username;
  const user = await User.findOne({ $or: [{ email: login }, { username: login }] });

  // Same message for "no user" and "wrong password", so attackers cannot find valid emails.
  if (!user || !(await user.isPasswordCorrect(password))) {
    throw new ApiError(401, "Invalid email/username or password");
  }

  const tokens = await generateAccessAndRefreshTokens(user._id);
  const loggedInUser = await User.findById(user._id).select(SAFE_FIELDS);

  return sendAuthCookies(res.status(200), tokens).json(
    new ApiResponse(200, { user: loggedInUser, accessToken: tokens.accessToken }, "User logged in successfully")
  );
});

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });

  const options = cookieOptions(0);
  delete options.maxAge;

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged out"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!incomingRefreshToken) throw new ApiError(401, "Unauthorized request");

  let decodedToken;
  try {
    decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Refresh token is invalid or expired");
  }

  const user = await User.findById(decodedToken?._id);
  if (!user || incomingRefreshToken !== user.refreshToken) {
    throw new ApiError(401, "Refresh token is expired or already used");
  }

  // Bug fix: the old code read "newRefreshToken", which does not exist, so the
  // refresh cookie was set to undefined and the user was logged out.
  const tokens = await generateAccessAndRefreshTokens(user._id);

  return sendAuthCookies(res.status(200), tokens).json(
    new ApiResponse(200, { accessToken: tokens.accessToken }, "Access token refreshed")
  );
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json(new ApiResponse(200, req.user, "User fetched successfully"));
});

const changeCurrentPassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (oldPassword === newPassword) {
    throw new ApiError(400, "New password cannot be the same as the old one");
  }

  const user = await User.findById(req.user._id);
  if (!(await user.isPasswordCorrect(oldPassword))) {
    throw new ApiError(401, "Invalid old password");
  }

  user.password = newPassword; // the pre-save hook hashes it
  await user.save();

  return res.status(200).json(new ApiResponse(200, {}, "Password changed successfully"));
});

const updateAccountDetails = asyncHandler(async (req, res) => {
  const { fullName, email } = req.body;

  const update = {};
  if (fullName) update.fullName = fullName;
  if (email) {
    const taken = await User.exists({ email, _id: { $ne: req.user._id } });
    if (taken) throw new ApiError(409, "This email is already used by another account");
    update.email = email;
  }

  const user = await User.findByIdAndUpdate(req.user._id, { $set: update }, { new: true }).select(SAFE_FIELDS);

  return res.status(200).json(new ApiResponse(200, user, "Account details updated successfully"));
});

const updateUserAvatar = asyncHandler(async (req, res) => {
  if (!req.file?.path) throw new ApiError(400, "Avatar file is missing");
  if (!isCloudinaryConfigured()) {
    throw new ApiError(503, "Image uploads are not set up on this server (Cloudinary keys missing)");
  }

  const avatar = await uploadOnCloudinary(req.file.path);
  if (!avatar?.secure_url) throw new ApiError(500, "Error while uploading avatar");

  const oldPublicId = req.user.avatar?.public_id;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { avatar: { public_id: avatar.public_id, url: avatar.secure_url } } },
    { new: true }
  ).select(SAFE_FIELDS);

  await deleteFromCloudinary(oldPublicId);

  return res.status(200).json(new ApiResponse(200, user, "Avatar image updated successfully"));
});

// --- ADMIN ONLY ---
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select(SAFE_FIELDS).sort({ createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, users, "All users fetched successfully"));
});

export {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
  changeCurrentPassword,
  updateAccountDetails,
  updateUserAvatar,
  getAllUsers,
};
