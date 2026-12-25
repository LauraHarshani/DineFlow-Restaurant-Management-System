import { findEmployeeById, findAllEmployees, createEmployeeWithUser, updateEmployeeById, deactivateEmployeeById } from "../repositories/employeeRepository.js";
import { findUserByEmail } from "../repositories/userRepository.js";
import { AppError } from "../utils/AppError.js";

const STAFF_ROLES = [
  "SUPER_ADMIN",
  "MANAGER",
  "CASHIER",
  "WAITER",
  "CHEF",
  "INVENTORY_STAFF",
  "HR_ADMIN",
];

// Return all employee records
export const listEmployees = async () => findAllEmployees();

// Return a single employee record or throw 404
export const getEmployee = async (id) => {
  const employee = await findEmployeeById(id);
  if (!employee) throw new AppError("Employee not found", 404);
  return employee;
};

// Create a staff account and linked employee profile
export const createEmployee = async (payload) => {
  const { name, email, password, role = "WAITER", employeeCode, designation } = payload;

  if (!name || !email || !password || !employeeCode || !designation) {
    throw new AppError(
      "Name, email, password, employeeCode, and designation are required",
      400
    );
  }

  if (!STAFF_ROLES.includes(role)) {
    throw new AppError("Invalid staff role provided", 400);
  }

  const existingUser = await findUserByEmail(email.trim().toLowerCase());
  if (existingUser) {
    throw new AppError("A user with this email already exists", 409);
  }

  return createEmployeeWithUser({ ...payload, role });
};

// Update employee and associated user account attributes
export const updateEmployee = async (id, payload) => {
  const employeeData = {};
  const userData = {};

  if (payload.employeeCode !== undefined) employeeData.employeeCode = payload.employeeCode.trim();
  if (payload.phone !== undefined) employeeData.phone = payload.phone;
  if (payload.address !== undefined) employeeData.address = payload.address;
  if (payload.designation !== undefined) employeeData.designation = payload.designation.trim();
  if (payload.salary !== undefined) employeeData.salary = payload.salary;
  if (payload.joinedDate !== undefined) employeeData.joinedDate = new Date(payload.joinedDate);

  if (payload.name !== undefined) userData.name = payload.name.trim();
  if (payload.isActive !== undefined) userData.isActive = Boolean(payload.isActive);

  if (payload.role !== undefined) {
    if (!STAFF_ROLES.includes(payload.role)) {
      throw new AppError("Invalid staff role provided", 400);
    }
    userData.role = payload.role;
  }

  const updated = await updateEmployeeById(id, employeeData, userData);
  if (!updated) throw new AppError("Employee not found", 404);
  return updated;
};

// Soft-delete an employee by deactivating the user record
export const deleteEmployee = async (id) => {
  const deactivated = await deactivateEmployeeById(id);
  if (!deactivated) throw new AppError("Employee not found", 404);
  return deactivated;
};