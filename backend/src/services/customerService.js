import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import * as customerRepo from "../repositories/customerRepository.js";

const JWT_SECRET = env.jwtSecret || process.env.JWT_SECRET || "dineflow_secret";

// Remove passwordHash before returning customer data
const sanitizeCustomer = (customer) => {
  const { passwordHash, ...safeCustomer } = customer;
  return safeCustomer;
};

// Generate JWT for authenticated customer
const signCustomerToken = (customer) => {
  return jwt.sign(
    { id: customer.id, email: customer.email, type: "CUSTOMER" },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Register a new customer
export const registerCustomer = async ({ fullName, email, phone, password }) => {
  if (!fullName || !email || !password) {
    throw new AppError("Full name, email, and password are required", 400);
  }

  const existing = await customerRepo.findCustomerByEmail(email.toLowerCase());
  if (existing) {
    throw new AppError("A customer with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const customer = await customerRepo.createCustomer({
    fullName: fullName.trim(),
    email: email.toLowerCase().trim(),
    phone: phone ? phone.trim() : null,
    passwordHash,
  });

  const token = signCustomerToken(customer);
  return { customer: sanitizeCustomer(customer), token };
};

// Login an existing customer
export const loginCustomer = async ({ email, password }) => {
  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const customer = await customerRepo.findCustomerByEmail(email.toLowerCase());
  if (!customer || !customer.isActive) {
    throw new AppError("Invalid email or password", 401);
  }

  const isMatch = await bcrypt.compare(password, customer.passwordHash);
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signCustomerToken(customer);
  return { customer: sanitizeCustomer(customer), token };
};

// Get customer profile by ID
export const getCustomerById = async (id) => {
  const customer = await customerRepo.findCustomerById(id);
  if (!customer) {
    throw new AppError("Customer not found", 404);
  }
  return sanitizeCustomer(customer);
};

// List all customers with pagination
export const listCustomers = async (query) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const search = query.search ? String(query.search).trim() : "";

  const { customers, total } = await customerRepo.findAllCustomers({
    page,
    limit,
    search,
  });

  return {
    customers,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

// Update customer profile or record
export const updateCustomer = async (id, payload) => {
  const existing = await customerRepo.findCustomerById(id);
  if (!existing) {
    throw new AppError("Customer not found", 404);
  }

  const updateData = {};
  if (payload.fullName !== undefined) updateData.fullName = payload.fullName.trim();
  if (payload.phone !== undefined) updateData.phone = payload.phone ? payload.phone.trim() : null;
  if (payload.isActive !== undefined) updateData.isActive = Boolean(payload.isActive);

  if (payload.password) {
    updateData.passwordHash = await bcrypt.hash(payload.password, 10);
  }

  return customerRepo.updateCustomerById(id, updateData);
};

// Delete customer record
export const deleteCustomer = async (id) => {
  const existing = await customerRepo.findCustomerById(id);
  if (!existing) {
    throw new AppError("Customer not found", 404);
  }
  await customerRepo.deleteCustomerById(id);
};