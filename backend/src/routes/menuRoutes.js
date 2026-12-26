import express from "express";
import * as menuController from "../controllers/menuController.js";

const router = express.Router();

// Category routes
router.get("/categories", menuController.getCategories);
router.post("/categories", menuController.createCategory);
router.patch("/categories/:id", menuController.updateCategory);
router.delete("/categories/:id", menuController.deleteCategory);

// Menu item CRUD + search & filter routes
router.get("/items", menuController.getMenuItems);
router.post("/items", menuController.createMenuItem);
router.get("/items/:id", menuController.getMenuItem);
router.patch("/items/:id", menuController.updateMenuItem);
router.delete("/items/:id", menuController.deleteMenuItem);

// Availability route
router.patch("/items/:id/availability", menuController.updateAvailability);

// Variation routes
router.post("/items/:id/variations", menuController.addVariation);
router.patch("/variations/:variationId", menuController.updateVariation);
router.delete("/variations/:variationId", menuController.deleteVariation);

export default router;