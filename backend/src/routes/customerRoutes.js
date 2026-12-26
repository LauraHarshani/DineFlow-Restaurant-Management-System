import express from "express";
import * as customerController from "../controllers/customerController.js";
import { authenticateCustomer } from "../middleware/customerAuthMiddleware.js";

const router = express.Router();

// Public customer auth routes
router.post("/register", customerController.register);
router.post("/login", customerController.login);

// Authenticated customer profile routes
router.get("/me", authenticateCustomer, customerController.getMyProfile);
router.patch("/me", authenticateCustomer, customerController.updateMyProfile);

// Customer CRUD routes
router.get("/", customerController.getAllCustomers);
router.get("/:id", customerController.getCustomer);
router.patch("/:id", customerController.updateCustomer);
router.delete("/:id", customerController.deleteCustomer);

export default router;