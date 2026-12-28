import {
  changeUserPassword,
  getCurrentUser,
  loginUser,
  registerUser,
  updateProfile,
} from "../services/authService.js";
import { logAuditEvent } from "../utils/auditLogger.js";

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const result = await registerUser({ name, email, password });

    await logAuditEvent({
      userId: result.user.id,
      action: "USER_REGISTERED",
      entity: "User",
      entityId: result.user.id,
      req,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await loginUser({ email, password });

    await logAuditEvent({
      userId: result.user.id,
      action: "USER_LOGIN",
      entity: "User",
      entityId: result.user.id,
      req,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout
export const logout = async (req, res, next) => {
  try {
    await logAuditEvent({
      userId: req.user.id,
      action: "USER_LOGOUT",
      entity: "User",
      entityId: req.user.id,
      req,
    });

    // Stateless JWT logout; client discards stored token
    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
export const getMe = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user.id);

    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/auth/profile
export const updateMe = async (req, res, next) => {
  try {
    const { name } = req.body;
    const user = await updateProfile(req.user.id, { name });

    await logAuditEvent({
      userId: req.user.id,
      action: "PROFILE_UPDATED",
      entity: "User",
      entityId: req.user.id,
      req,
    });

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/auth/change-password
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    await changeUserPassword(req.user.id, { currentPassword, newPassword });

    await logAuditEvent({
      userId: req.user.id,
      action: "PASSWORD_CHANGED",
      entity: "User",
      entityId: req.user.id,
      req,
    });

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
};