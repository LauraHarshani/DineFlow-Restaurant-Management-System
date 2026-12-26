import prisma from "../config/database.js";

// Create a new customer feedback record
export const createFeedback = async (data) => {
  return prisma.customerFeedback.create({
    data,
    include: {
      customer: { select: { id: true, fullName: true } },
      menuItem: { select: { id: true, name: true } },
    },
  });
};

// List feedback with pagination and optional filters
export const findAllFeedback = async ({ menuItemId, customerId, minRating, page = 1, limit = 10 }) => {
  const skip = (page - 1) * limit;
  const where = {};

  if (menuItemId) where.menuItemId = Number(menuItemId);
  if (customerId) where.customerId = Number(customerId);
  if (minRating) where.rating = { gte: Number(minRating) };

  const [feedbacks, total] = await Promise.all([
    prisma.customerFeedback.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { id: true, fullName: true } },
        menuItem: { select: { id: true, name: true } },
      },
    }),
    prisma.customerFeedback.count({ where }),
  ]);

  return { feedbacks, total };
};

// Find a single feedback record by ID
export const findFeedbackById = async (id) => {
  return prisma.customerFeedback.findUnique({
    where: { id: Number(id) },
  });
};

// Delete a feedback record by ID
export const deleteFeedbackById = async (id) => {
  return prisma.customerFeedback.delete({
    where: { id: Number(id) },
  });
};

// Get average rating and total review count for a menu item
export const getMenuItemRatingStats = async (menuItemId) => {
  return prisma.customerFeedback.aggregate({
    where: { menuItemId: Number(menuItemId) },
    _avg: { rating: true },
    _count: { rating: true },
  });
};