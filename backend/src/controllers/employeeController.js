import {
  createEmployee,
  deleteEmployee,
  getEmployee,
  listEmployees,
  updateEmployee,
} from "../services/employeeService.js";
import { AppError } from "../utils/AppError.js";
import { logAuditEvent } from "../utils/auditLogger.js";

const parseId = (rawId) => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Invalid employee ID", 400);
  }
  return id;
};

// GET /api/employees
export const getAll = async (req, res, next) => {
  try {
    const employees = await listEmployees();
    res.status(200).json({
      success: true,
      message: "Employees retrieved successfully",
      data: { employees },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/employees/:id
export const getById = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const employee = await getEmployee(id);
    res.status(200).json({
      success: true,
      message: "Employee retrieved successfully",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/employees
export const create = async (req, res, next) => {
  try {
    const employee = await createEmployee(req.body);

    await logAuditEvent({
      userId: req.user.id,
      action: "EMPLOYEE_CREATED",
      entity: "Employee",
      entityId: employee.id,
      metadata: {
        employeeCode: employee.employeeCode,
        role: employee.user?.role,
      },
      req,
    });

    res.status(201).json({
      success: true,
      message: "Employee created successfully",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/employees/:id
export const update = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const employee = await updateEmployee(id, req.body);

    await logAuditEvent({
      userId: req.user.id,
      action: "EMPLOYEE_UPDATED",
      entity: "Employee",
      entityId: employee.id,
      metadata: { updatedFields: Object.keys(req.body || {}) },
      req,
    });

    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/employees/:id
export const remove = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const employee = await deleteEmployee(id);

    await logAuditEvent({
      userId: req.user.id,
      action: "EMPLOYEE_DEACTIVATED",
      entity: "Employee",
      entityId: employee.id,
      metadata: { employeeCode: employee.employeeCode },
      req,
    });

    res.status(200).json({
      success: true,
      message: "Employee deactivated successfully",
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};