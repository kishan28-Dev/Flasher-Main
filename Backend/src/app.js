// In backend/src/app.js

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/error.middleware.js";
import helmet from "helmet"; 
import rateLimit from "express-rate-limit"; 
import path from "path"; // +++ NEW IMPORT
import { fileURLToPath } from 'url'; // +++ NEW IMPORT

const app = express();

// --- Middleware Setup ---
// No need for complex CORS setup anymore since it's the same origin
// A simple cors() call is fine, or you can even remove it if you want.
app.use(cors());

app.set('trust proxy', 1); 
app.use(helmet({
    contentSecurityPolicy: false, // In a production app, configure this properly
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: "Too many requests from this IP, please try again after 15 minutes",
});
app.use(limiter);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
// We will serve static files from the build folder later
// app.use(express.static("public")); // You can keep this for your /public/temp folder
app.use(cookieParser());

// --- API ROUTES ---
// All your API routes will now be prefixed here
import userRouter from "./routes/user.routes.js";
import productRouter from "./routes/product.routes.js";
import categoryRouter from "./routes/category.routes.js";
import wishlistRouter from "./routes/wishlist.routes.js";
import cartRouter from "./routes/cart.routes.js";
import orderRouter from "./routes/order.routes.js";
import reviewRouter from "./routes/review.routes.js";

app.use("/api/v1/users", userRouter);
app.use("/api/v1/products", productRouter);
app.use("/api/v1/categories", categoryRouter);
app.use("/api/v1/wishlist", wishlistRouter);
app.use("/api/v1/cart", cartRouter);
app.use("/api/v1/orders", orderRouter);
app.use("/api/v1/reviews", reviewRouter); 

// --- STATIC FILE SERVING FOR REACT FRONTEND ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// This line assumes your backend's package.json is in the root 'Backend' folder
// It navigates up one level, then into 'Frontend/dist'
app.use(express.static(path.join(__dirname, '../../Frontend/dist')));

// This is the catch-all that sends the React app's index.html
// for any request that doesn't match an API route.
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../Frontend/dist/index.html'));
});


// --- ERROR HANDLER (must be last) ---
app.use(errorHandler);

export { app };