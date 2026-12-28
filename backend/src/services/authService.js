import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import {
  createUser,
  findUserByEmail,
  findUserById,
  updateUserById,
} from "../repositories/userRepository.js";

// Generate signed JWT token for a user
const signToken = (user) => {
  return jwt.sign(
    { userId: user.id, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
};

// Register a new customer/user account
export const registerUser = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await findUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await createUser({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: "CUSTOMER",
  });

  const token = signToken(user);

  return { user, token };
};

// Authenticate user with email and password
export const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await findUserByEmail(normalizedEmail);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isActive) {
    throw new AppError("Your account has been deactivated", 403);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(user);
  const { password: _, ...safeUser } = user;

  return { user: safeUser, token };
};

// Get current logged-in user profile
export const getCurrentUser = async (userId) => {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return user;
};

// Update current user's profile fields (name only)
export const updateProfile = async (userId, { name }) => {
  const existing = await getCurrentUser(userId);
  const updateData = {};

  if (name !== undefined) {
    const trimmed = String(name).trim();
    if (trimmed.length < 2) {
      throw new AppError("Name must be at least 2 characters", 422);
    }
    updateData.name = trimmed;
  }

  if (Object.keys(updateData).length === 0) {
    return existing;
  }

  return updateUserById(userId, updateData);
};

// Verify current password, hash new password, and update DB (FR-007)
export const changeUserPassword = async (userId, { currentPassword, newPassword }) => {
  const currentUser = await getCurrentUser(userId);
  const authUser = await findUserByEmail(currentUser.email);

  if (!authUser) {
    throw new AppError("User not found", 404);
  }

  const isValid = await bcrypt.compare(currentPassword, authUser.password);
  if (!isValid) {
    throw new AppError("Current password is incorrect", 401);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await updateUserById(userId, { password: hashedPassword });
};