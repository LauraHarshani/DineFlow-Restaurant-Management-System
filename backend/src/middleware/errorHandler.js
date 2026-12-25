import { AppError } from "../utils/AppError.js";

// Central Express error-handling middleware
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = err.errors || [];

  // Map common Prisma errors to clean HTTP responses
  if (err.code === "P2002") {
    statusCode = 409;
    message = "A record with this unique value already exists";
  } else if (err.code === "P2025") {
    statusCode = 404;
    message = "Requested record was not found";
  } else if (err.code === "P2003") {
    statusCode = 400;
    message = "Invalid reference ID provided";
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token has expired";
  }

  if (!(err instanceof AppError) && statusCode === 500) {
    console.error("Unhandled Error:", err);
  }

  const payload = {
    success: false,
    message,
    errors,
  };

  if (process.env.NODE_ENV !== "production" && err.stack && statusCode === 500) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
};