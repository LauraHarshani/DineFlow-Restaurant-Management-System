import prisma from "../config/database.js";

// Find a user by unique email address
export const findUserByEmail = async (email) => {
  return prisma.user.findUnique({
    where: { email },
    include: { employee: true },
  });
};

// Find a user by ID without exposing the password hash
export const findUserById = async (id) => {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      employee: true,
    },
  });
};

// Create a new user account
export const createUser = async (data) => {
  return prisma.user.create({
    data,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

// Update user profile details
export const updateUserById = async (id, data) => {
  return prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      employee: true,
    },
  });
};