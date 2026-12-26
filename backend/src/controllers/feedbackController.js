import * as feedbackService from "../services/feedbackService.js";

export const createFeedback = async (req, res, next) => {
  try {
    const data = await feedbackService.submitFeedback(req.customer.id, req.body);
    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      data,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllFeedback = async (req, res, next) => {
  try {
    const { feedbacks, meta } = await feedbackService.listFeedback(req.query);
    res.status(200).json({
      success: true,
      message: "Feedback retrieved successfully",
      data: feedbacks,
      meta,
    });
  } catch (err) {
    next(err);
  }
};

export const getMenuItemRatingSummary = async (req, res, next) => {
  try {
    const data = await feedbackService.getMenuItemRatingSummary(req.params.menuItemId);
    res.status(200).json({
      success: true,
      message: "Rating summary retrieved successfully",
      data,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteFeedback = async (req, res, next) => {
  try {
    await feedbackService.deleteFeedback(req.params.id, req.customer.id);
    res.status(200).json({
      success: true,
      message: "Feedback deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};