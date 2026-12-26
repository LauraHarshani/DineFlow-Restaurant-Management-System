import express from "express";
import * as feedbackController from "../controllers/feedbackController.js";
import { authenticateCustomer } from "../middleware/customerAuthMiddleware.js";

const router = express.Router();

// Public routes to view reviews and menu item rating summaries
router.get("/", feedbackController.getAllFeedback);
router.get("/menu-items/:menuItemId/summary", feedbackController.getMenuItemRatingSummary);

// Authenticated customer routes to submit or delete their own feedback
router.post("/", authenticateCustomer, feedbackController.createFeedback);
router.delete("/:id", authenticateCustomer, feedbackController.deleteFeedback);

export default router;