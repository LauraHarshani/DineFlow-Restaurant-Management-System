import { runValidation } from "./validate.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Minimum 8 chars, at least 1 letter and 1 number
const STRONG_PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export const validateRegister = runValidation([
  (req) => {
    const name = req.body?.name?.trim();
    if (!name || name.length < 2) {
      return { field: "name", message: "Name must be at least 2 characters" };
    }
  },
  (req) => {
    const email = req.body?.email?.trim().toLowerCase();
    if (!email || !EMAIL_REGEX.test(email)) {
      return { field: "email", message: "Valid email is required" };
    }
  },
  (req) => {
    const password = req.body?.password || "";
    if (!STRONG_PASSWORD_REGEX.test(password)) {
      return {
        field: "password",
        message: "Password must be at least 8 characters and include a letter and number",
      };
    }
  },
]);

export const validateLogin = runValidation([
  (req) => {
    const email = req.body?.email?.trim().toLowerCase();
    if (!email || !EMAIL_REGEX.test(email)) {
      return { field: "email", message: "Valid email is required" };
    }
  },
  (req) => {
    if (!req.body?.password) {
      return { field: "password", message: "Password is required" };
    }
  },
]);

export const validateChangePassword = runValidation([
  (req) => {
    if (!req.body?.currentPassword) {
      return { field: "currentPassword", message: "Current password is required" };
    }
  },
  (req) => {
    const newPassword = req.body?.newPassword || "";
    if (!STRONG_PASSWORD_REGEX.test(newPassword)) {
      return {
        field: "newPassword",
        message: "New password must be at least 8 characters and include a letter and number",
      };
    }
  },
  (req) => {
    if (req.body?.currentPassword && req.body?.newPassword === req.body?.currentPassword) {
      return {
        field: "newPassword",
        message: "New password must be different from current password",
      };
    }
  },
]);