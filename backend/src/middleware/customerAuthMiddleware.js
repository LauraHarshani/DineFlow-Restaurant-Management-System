import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const JWT_SECRET = env.jwtSecret || process.env.JWT_SECRET || "dineflow_secret";

// Verify customer JWT from Authorization header
export const authenticateCustomer = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("Authentication required", 401));
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.type !== "CUSTOMER") {
      return next(new AppError("Invalid customer token", 403));
    }
    req.customer = decoded;
    next();
  } catch (err) {
    next(new AppError("Invalid or expired token", 401));
  }
};