import * as menuService from "../services/menuService.js";

// --- Categories ---
export const createCategory = async (req, res, next) => {
  try {
    const data = await menuService.createCategory(req.body);
    res.status(201).json({ success: true, message: "Category created", data });
  } catch (err) {
    next(err);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const data = await menuService.getAllCategories();
    res.status(200).json({ success: true, message: "Categories retrieved", data });
  } catch (err) {
    next(err);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const data = await menuService.updateCategory(req.params.id, req.body);
    res.status(200).json({ success: true, message: "Category updated", data });
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    await menuService.deleteCategory(req.params.id);
    res.status(200).json({ success: true, message: "Category deleted" });
  } catch (err) {
    next(err);
  }
};

// --- Menu Items ---
export const createMenuItem = async (req, res, next) => {
  try {
    const data = await menuService.createMenuItem(req.body);
    res.status(201).json({ success: true, message: "Menu item created", data });
  } catch (err) {
    next(err);
  }
};

export const getMenuItems = async (req, res, next) => {
  try {
    const { items, meta } = await menuService.listMenuItems(req.query);
    res.status(200).json({
      success: true,
      message: "Menu items retrieved",
      data: items,
      meta,
    });
  } catch (err) {
    next(err);
  }
};

export const getMenuItem = async (req, res, next) => {
  try {
    const data = await menuService.getMenuItemById(req.params.id);
    res.status(200).json({ success: true, message: "Menu item retrieved", data });
  } catch (err) {
    next(err);
  }
};

export const updateMenuItem = async (req, res, next) => {
  try {
    const data = await menuService.updateMenuItem(req.params.id, req.body);
    res.status(200).json({ success: true, message: "Menu item updated", data });
  } catch (err) {
    next(err);
  }
};

export const updateAvailability = async (req, res, next) => {
  try {
    const data = await menuService.updateMenuItemAvailability(
      req.params.id,
      req.body.isAvailable
    );
    res.status(200).json({
      success: true,
      message: "Menu item availability updated",
      data,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteMenuItem = async (req, res, next) => {
  try {
    await menuService.deleteMenuItem(req.params.id);
    res.status(200).json({ success: true, message: "Menu item deleted" });
  } catch (err) {
    next(err);
  }
};

// --- Variations ---
export const addVariation = async (req, res, next) => {
  try {
    const data = await menuService.addVariation(req.params.id, req.body);
    res.status(201).json({ success: true, message: "Variation added", data });
  } catch (err) {
    next(err);
  }
};

export const updateVariation = async (req, res, next) => {
  try {
    const data = await menuService.updateVariation(req.params.variationId, req.body);
    res.status(200).json({ success: true, message: "Variation updated", data });
  } catch (err) {
    next(err);
  }
};

export const deleteVariation = async (req, res, next) => {
  try {
    await menuService.deleteVariation(req.params.variationId);
    res.status(200).json({ success: true, message: "Variation deleted" });
  } catch (err) {
    next(err);
  }
};