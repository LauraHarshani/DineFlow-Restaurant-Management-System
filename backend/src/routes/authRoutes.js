import { Router } from "express";
import {
  changePassword,
  getMe,
  login,
  logout,
  register,
  updateMe,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import {
  validateChangePassword,
  validateLogin,
  validateRegister,
} from "../validators/authValidator.js";

const router = Router();

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);
router.patch("/profile", protect, updateMe);
router.patch("/change-password", protect, validateChangePassword, changePassword);

export default router;