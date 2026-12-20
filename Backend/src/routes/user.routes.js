import { Router } from "express";
import {
  loginUser,
  logoutUser,
  registerUser,
  refreshAccessToken,
  getCurrentUser,
  changeCurrentPassword,
  updateAccountDetails,
  updateUserAvatar,
  getAllUsers,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { verifyAdmin } from "../middlewares/admin.middleware.js";
import { authLimiter } from "../middlewares/rateLimit.middleware.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  updateAccountSchema,
} from "../validators/schemas.js";

const router = Router();

// --- Public routes ---
router.route("/register").post(authLimiter, upload.single("avatar"), validateBody(registerSchema), registerUser);
router.route("/login").post(authLimiter, validateBody(loginSchema), loginUser);
router.route("/refresh-token").post(refreshAccessToken);

// --- Logged-in routes ---
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/current-user").get(verifyJWT, getCurrentUser);
router.route("/change-password").post(verifyJWT, validateBody(changePasswordSchema), changeCurrentPassword);
router.route("/update-account").patch(verifyJWT, validateBody(updateAccountSchema), updateAccountDetails);
router.route("/avatar").patch(verifyJWT, upload.single("avatar"), updateUserAvatar);

// --- Admin only ---
router.route("/all-users").get(verifyJWT, verifyAdmin, getAllUsers);

export default router;
