import { rateLimit } from "express-rate-limit";

const json = (message) => ({ success: false, statusCode: 429, message, errors: [], data: null });

// General limit for the whole API.
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 500,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: json("Too many requests. Please try again later."),
});

// Stops password guessing on login and register.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: json("Too many login attempts. Please wait 15 minutes."),
});

// AI calls cost money, so they get a tighter limit.
export const aiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: json("Too many AI requests. Please try again in a few minutes."),
});
