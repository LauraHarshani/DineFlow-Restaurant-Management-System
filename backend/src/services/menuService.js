import { AppError } from "../utils/AppError.js";
import * as menuRepo from "../repositories/menuRepository.js";

// --- Categories ---
export const createCategory = async ({ name, description, sortOrder, isActive }) => {
  if (!name) {
    throw new AppError("Category name is required", 400);
  }
  return menuRepo.createCategory({
    name: name.trim(),
    description: description ? description.trim() : null,
    sortOrder: sortOrder !== undefined ? Number(sortOrder) : 0,
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });
};

export const getAllCategories = async () => {
  return menuRepo.findAllCategories();
};

export const updateCategory = async (id, payload) => {
  const existing = await menuRepo.findCategoryById(id);
  if (!existing) {
    throw new AppError("Menu category not found", 404);
  }

  const updateData = {};
  if (payload.name !== undefined) updateData.name = payload.name.trim();
  if (payload.description !== undefined) updateData.description = payload.description;
  if (payload.sortOrder !== undefined) updateData.sortOrder = Number(payload.sortOrder);
  if (payload.isActive !== undefined) updateData.isActive = Boolean(payload.isActive);

  return menuRepo.updateCategoryById(id, updateData);
};

export const deleteCategory = async (id) => {
  const existing = await menuRepo.findCategoryById(id);
  if (!existing) {
    throw new AppError("Menu category not found", 404);
  }
  await menuRepo.deleteCategoryById(id);
};

// --- Menu Items ---
export const createMenuItem = async (payload) => {
  const { categoryId, name, description, basePrice, isAvailable, dietaryTags, imageUrl } = payload;

  if (!categoryId || !name || basePrice === undefined) {
    throw new AppError("categoryId, name, and basePrice are required", 400);
  }

  const category = await menuRepo.findCategoryById(categoryId);
  if (!category) {
    throw new AppError("Selected menu category does not exist", 404);
  }

  return menuRepo.createMenuItem({
    categoryId: Number(categoryId),
    name: name.trim(),
    description: description ? description.trim() : null,
    basePrice: Number(basePrice),
    isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
    dietaryTags: dietaryTags ? String(dietaryTags).trim() : null,
    imageUrl: imageUrl ? String(imageUrl).trim() : null,
  });
};

export const listMenuItems = async (query) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));

  const { items, total } = await menuRepo.findMenuItems({
    q: query.q ? String(query.q).trim() : "",
    categoryId: query.categoryId,
    isAvailable: query.isAvailable,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    dietaryTag: query.dietaryTag ? String(query.dietaryTag).trim() : "",
    page,
    limit,
    sortBy: query.sortBy,
    sortOrder: query.sortOrder,
  });

  return {
    items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getMenuItemById = async (id) => {
  const item = await menuRepo.findMenuItemById(id);
  if (!item) {
    throw new AppError("Menu item not found", 404);
  }
  return item;
};

export const updateMenuItem = async (id, payload) => {
  const existing = await menuRepo.findMenuItemById(id);
  if (!existing) {
    throw new AppError("Menu item not found", 404);
  }

  const updateData = {};
  if (payload.categoryId !== undefined) updateData.categoryId = Number(payload.categoryId);
  if (payload.name !== undefined) updateData.name = payload.name.trim();
  if (payload.description !== undefined) updateData.description = payload.description;
  if (payload.basePrice !== undefined) updateData.basePrice = Number(payload.basePrice);
  if (payload.isAvailable !== undefined) updateData.isAvailable = Boolean(payload.isAvailable);
  if (payload.dietaryTags !== undefined) updateData.dietaryTags = payload.dietaryTags;
  if (payload.imageUrl !== undefined) updateData.imageUrl = payload.imageUrl;

  return menuRepo.updateMenuItemById(id, updateData);
};

export const updateMenuItemAvailability = async (id, isAvailable) => {
  if (typeof isAvailable !== "boolean") {
    throw new AppError("isAvailable must be a boolean (true or false)", 400);
  }
  const existing = await menuRepo.findMenuItemById(id);
  if (!existing) {
    throw new AppError("Menu item not found", 404);
  }
  return menuRepo.updateMenuItemById(id, { isAvailable });
};

export const deleteMenuItem = async (id) => {
  const existing = await menuRepo.findMenuItemById(id);
  if (!existing) {
    throw new AppError("Menu item not found", 404);
  }
  await menuRepo.deleteMenuItemById(id);
};

// --- Menu Variations ---
export const addVariation = async (menuItemId, { name, priceDelta, isAvailable }) => {
  const item = await menuRepo.findMenuItemById(menuItemId);
  if (!item) {
    throw new AppError("Menu item not found", 404);
  }
  if (!name) {
    throw new AppError("Variation name is required", 400);
  }

  return menuRepo.createVariation({
    menuItemId: Number(menuItemId),
    name: name.trim(),
    priceDelta: priceDelta !== undefined ? Number(priceDelta) : 0,
    isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
  });
};

export const updateVariation = async (variationId, payload) => {
  const existing = await menuRepo.findVariationById(variationId);
  if (!existing) {
    throw new AppError("Menu variation not found", 404);
  }

  const updateData = {};
  if (payload.name !== undefined) updateData.name = payload.name.trim();
  if (payload.priceDelta !== undefined) updateData.priceDelta = Number(payload.priceDelta);
  if (payload.isAvailable !== undefined) updateData.isAvailable = Boolean(payload.isAvailable);

  return menuRepo.updateVariationById(variationId, updateData);
};

export const deleteVariation = async (variationId) => {
  const existing = await menuRepo.findVariationById(variationId);
  if (!existing) {
    throw new AppError("Menu variation not found", 404);
  }
  await menuRepo.deleteVariationById(variationId);
};