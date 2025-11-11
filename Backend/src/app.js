import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/error.middleware.js";
import helmet from "helmet"; 
import rateLimit from "express-rate-limit"; 

const app = express();

app.use(helmet());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: "Too many requests from this IP, please try again after 15 minutes",
});
app.use(limiter);

console.log('CORS_ORIGIN:', process.env.CORS_ORIGIN);
// Configure CORS
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);

// Middleware for parsing JSON bodies
app.use(express.json({ limit: "16kb" }));

// Middleware for parsing URL-encoded bodies
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

// Middleware for serving static files (e.g., from a 'public' folder)
app.use(express.static("public"));

// Middleware for parsing cookies
app.use(cookieParser());

app.get("/", (req, res) => {
    res.send(`<h1>Flasher API is Working!!!</h1>`);
});
// --- ROUTES IMPORT ---
import userRouter from "./routes/user.routes.js";
import productRouter from "./routes/product.routes.js";
import categoryRouter from "./routes/category.routes.js";
import wishlistRouter from "./routes/wishlist.routes.js";
import cartRouter from "./routes/cart.routes.js";
import orderRouter from "./routes/order.routes.js";
import reviewRouter from "./routes/review.routes.js";
import jarvisRouter from "./routes/jarvis.routes.js";

// --- ROUTES DECLARATION ---
app.use("/api/v1/users", userRouter);
app.use("/api/v1/products", productRouter);
app.use("/api/v1/categories", categoryRouter);
app.use("/api/v1/wishlist", wishlistRouter);
app.use("/api/v1/cart", cartRouter);
app.use("/api/v1/orders", orderRouter);
app.use("/api/v1/reviews", reviewRouter); 
app.use("/api/v1/jarvis", jarvisRouter);

app.use(errorHandler);

export { app };