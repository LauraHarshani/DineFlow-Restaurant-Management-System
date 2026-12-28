import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { findUserById } from "../repositories/userRepository.js";

// Verify JWT Bearer token and attach authenticated user to req.user
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(new AppError("Authentication token is required", 401));
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, env.jwtSecret);

    const user = await findUserById(decoded.userId);
    if (!user) {
      return next(new AppError("User account no longer exists", 401));
    }

    if (!user.isActive) {
      return next(new AppError("User account is deactivated", 403));
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

// Restrict access to specific Role enum values (RBAC)
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action", 403)
      );
    }

    next();
  };
};