import { AppError } from "../utils/AppError.js";

// Generic validator runner for schema-based checks
export const runValidation = (rules) => (req, res, next) => {
  const errors = [];

  for (const rule of rules) {
    const error = rule(req);
    if (error) errors.push(error);
  }

  if (errors.length > 0) {
    return next(new AppError("Validation failed", 422, errors));
  }

  next();
};