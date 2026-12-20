import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import { apiLimiter } from "./middlewares/rateLimit.middleware.js";
import { removeLocalFile } from "./utils/cloudinary.js";

import userRouter from "./routes/user.routes.js";
import productRouter from "./routes/product.routes.js";
import categoryRouter from "./routes/category.routes.js";
import wishlistRouter from "./routes/wishlist.routes.js";
import cartRouter from "./routes/cart.routes.js";
import orderRouter from "./routes/order.routes.js";
import reviewRouter from "./routes/review.routes.js";
import jarvisRouter from "./routes/jarvis.routes.js";
import aiRouter from "./routes/ai.routes.js";

const app = express();

// Needed on Render/Railway etc. so rate limits see the real visitor IP.
app.set("trust proxy", 1);

app.use(helmet());

// CORS: login cookies do NOT work with origin "*", so we allow an explicit list.
// Put several addresses in CORS_ORIGIN separated by commas.
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Requests with no Origin header (Postman, server-to-server) are allowed.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// Any uploaded temp file is deleted once the response is sent, even if the request failed.
app.use((req, res, next) => {
  res.on("finish", () => removeLocalFile(req.file?.path));
  next();
});

app.get("/", (req, res) => {
  res.send("<h1>Flasher API is Working!!!</h1>");
});
app.get("/api/v1/health", (req, res) => res.json({ ok: true }));

// The old limit (100 requests per 15 minutes) was easy to hit just by browsing,
// because every page makes several API calls.
app.use("/api/v1", apiLimiter);

app.use("/api/v1/users", userRouter);
app.use("/api/v1/products", productRouter);
app.use("/api/v1/categories", categoryRouter);
app.use("/api/v1/wishlist", wishlistRouter);
app.use("/api/v1/cart", cartRouter);
app.use("/api/v1/orders", orderRouter);
app.use("/api/v1/reviews", reviewRouter);
app.use("/api/v1/jarvis", jarvisRouter);
app.use("/api/v1/ai", aiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
