import prisma from "../config/database.js";

// --- Menu Categories ---
export const createCategory = async (data) => {
  return prisma.menuCategory.create({ data });
};

export const findAllCategories = async () => {
  return prisma.menuCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { items: true } },
    },
  });
};

export const findCategoryById = async (id) => {
  return prisma.menuCategory.findUnique({
    where: { id: Number(id) },
  });
};

export const updateCategoryById = async (id, data) => {
  return prisma.menuCategory.update({
    where: { id: Number(id) },
    data,
  });
};

export const deleteCategoryById = async (id) => {
  return prisma.menuCategory.delete({
    where: { id: Number(id) },
  });
};

// --- Menu Items ---
export const createMenuItem = async (data) => {
  return prisma.menuItem.create({
    data,
    include: { category: true, variations: true },
  });
};

export const findMenuItems = async ({
  q,
  categoryId,
  isAvailable,
  minPrice,
  maxPrice,
  dietaryTag,
  page = 1,
  limit = 10,
  sortBy = "createdAt",
  sortOrder = "desc",
}) => {
  const skip = (page - 1) * limit;
  const where = {};

  if (q) {
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
    ];
  }

  if (categoryId) {
    where.categoryId = Number(categoryId);
  }

  if (isAvailable !== undefined && isAvailable !== "") {
    where.isAvailable = isAvailable === "true" || isAvailable === true;
  }

  if (dietaryTag) {
    where.dietaryTags = { contains: dietaryTag };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.basePrice = {};
    if (minPrice !== undefined && minPrice !== "") {
      where.basePrice.gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== "") {
      where.basePrice.lte = Number(maxPrice);
    }
  }

  const allowedSortFields = ["createdAt", "name", "basePrice"];
  const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
  const safeSortOrder = sortOrder === "asc" ? "asc" : "desc";

  const [items, total] = await Promise.all([
    prisma.menuItem.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [safeSortBy]: safeSortOrder },
      include: {
        category: { select: { id: true, name: true } },
        variations: true,
      },
    }),
    prisma.menuItem.count({ where }),
  ]);

  return { items, total };
};

export const findMenuItemById = async (id) => {
  return prisma.menuItem.findUnique({
    where: { id: Number(id) },
    include: {
      category: true,
      variations: true,
    },
  });
};

export const updateMenuItemById = async (id, data) => {
  return prisma.menuItem.update({
    where: { id: Number(id) },
    data,
    include: {
      category: true,
      variations: true,
    },
  });
};

export const deleteMenuItemById = async (id) => {
  return prisma.menuItem.delete({
    where: { id: Number(id) },
  });
};

// --- Menu Variations ---
export const createVariation = async (data) => {
  return prisma.menuVariation.create({ data });
};

export const findVariationById = async (id) => {
  return prisma.menuVariation.findUnique({
    where: { id: Number(id) },
  });
};

export const updateVariationById = async (id, data) => {
  return prisma.menuVariation.update({
    where: { id: Number(id) },
    data,
  });
};

export const deleteVariationById = async (id) => {
  return prisma.menuVariation.delete({
    where: { id: Number(id) },
  });
};