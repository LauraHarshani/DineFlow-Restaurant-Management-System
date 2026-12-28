import { AppError } from "../utils/AppError.js";
import * as feedbackRepo from "../repositories/feedbackRepository.js";
import * as customerRepo from "../repositories/customerRepository.js";
import * as menuRepo from "../repositories/menuRepository.js";

// Submit a new customer feedback and rating
export const submitFeedback = async (customerId, { menuItemId, orderRef, rating, comment }) => {
  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    throw new AppError("Rating must be an integer between 1 and 5", 400);
  }

  const customer = await customerRepo.findCustomerById(customerId);
  if (!customer) {
    throw new AppError("Customer not found", 404);
  }

  if (menuItemId) {
    const item = await menuRepo.findMenuItemById(menuItemId);
    if (!item) {
      throw new AppError("Menu item not found", 404);
    }
  }

  return feedbackRepo.createFeedback({
    customerId: Number(customerId),
    menuItemId: menuItemId ? Number(menuItemId) : null,
    orderRef: orderRef ? String(orderRef).trim() : null,
    rating: numericRating,
    comment: comment ? String(comment).trim() : null,
  });
};

// List feedback with pagination and filters
export const listFeedback = async (query) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));

  const { feedbacks, total } = await feedbackRepo.findAllFeedback({
    menuItemId: query.menuItemId,
    customerId: query.customerId,
    minRating: query.minRating,
    page,
    limit,
  });

  return {
    feedbacks,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

// Get rating summary (average + count) for a specific menu item
export const getMenuItemRatingSummary = async (menuItemId) => {
  const item = await menuRepo.findMenuItemById(menuItemId);
  if (!item) {
    throw new AppError("Menu item not found", 404);
  }

  const stats = await feedbackRepo.getMenuItemRatingStats(menuItemId);
  return {
    menuItemId: Number(menuItemId),
    menuItemName: item.name,
    averageRating: stats._avg.rating ? Number(stats._avg.rating.toFixed(2)) : 0,
    totalReviews: stats._count.rating,
  };
};

// Delete feedback (owner check)
export const deleteFeedback = async (feedbackId, customerId) => {
  const existing = await feedbackRepo.findFeedbackById(feedbackId);
  if (!existing) {
    throw new AppError("Feedback not found", 404);
  }

  if (existing.customerId !== Number(customerId)) {
    throw new AppError("You can only delete your own feedback", 403);
  }

  await feedbackRepo.deleteFeedbackById(feedbackId);
};