import { Router } from "express";
import {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/order.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { verifyAdmin } from "../middlewares/admin.middleware.js";
import { validateBody, validateObjectId } from "../middlewares/validate.middleware.js";
import { createOrderSchema, orderStatusSchema } from "../validators/schemas.js";

const router = Router();

// All routes need a logged-in user.
router.use(verifyJWT);

// --- Customer ---
router.route("/create").post(validateBody(createOrderSchema), createOrder);
router.route("/my-orders").get(getMyOrders);

// --- Admin (declared before "/:orderId" so "admin" is never read as an id) ---
router.route("/admin/all").get(verifyAdmin, getAllOrders);
router
  .route("/admin/status/:orderId")
  .patch(verifyAdmin, validateObjectId("orderId"), validateBody(orderStatusSchema), updateOrderStatus);

router.route("/:orderId").get(validateObjectId("orderId"), getOrderById);
router.route("/:orderId/cancel").post(validateObjectId("orderId"), cancelMyOrder);

export default router;
