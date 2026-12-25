import { runValidation } from "./validate.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STRONG_PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
const STAFF_ROLES = [
  "SUPER_ADMIN",
  "MANAGER",
  "CASHIER",
  "WAITER",
  "CHEF",
  "INVENTORY_STAFF",
  "HR_ADMIN",
];

export const validateCreateEmployee = runValidation([
  (req) => {
    if (!req.body?.name?.trim()) {
      return { field: "name", message: "Name is required" };
    }
  },
  (req) => {
    const email = req.body?.email?.trim().toLowerCase();
    if (!email || !EMAIL_REGEX.test(email)) {
      return { field: "email", message: "Valid email is required" };
    }
  },
  (req) => {
    if (!STRONG_PASSWORD_REGEX.test(req.body?.password || "")) {
      return {
        field: "password",
        message: "Password must be at least 8 characters with a letter and number",
      };
    }
  },
  (req) => {
    if (req.body?.role && !STAFF_ROLES.includes(req.body.role)) {
      return { field: "role", message: "Invalid staff role" };
    }
  },
  (req) => {
    if (!req.body?.employeeCode?.trim()) {
      return { field: "employeeCode", message: "Employee code is required" };
    }
  },
  (req) => {
    if (!req.body?.designation?.trim()) {
      return { field: "designation", message: "Designation is required" };
    }
  },
]);

export const validateUpdateEmployee = runValidation([
  (req) => {
    if (req.body?.role !== undefined && !STAFF_ROLES.includes(req.body.role)) {
      return { field: "role", message: "Invalid staff role" };
    }
  },
  (req) => {
    if (
      req.body?.salary !== undefined &&
      req.body.salary !== null &&
      (Number.isNaN(Number(req.body.salary)) || Number(req.body.salary) < 0)
    ) {
      return { field: "salary", message: "Salary must be a non-negative number" };
    }
  },
]);