import bcrypt from "bcryptjs";
import prisma from "../config/database.js";

// Fetch all employee profiles with their linked user accounts
export const findAllEmployees = async () => {
  return prisma.employee.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      },
    },
  });
};

// Fetch a single employee by ID
export const findEmployeeById = async (id) => {
  return prisma.employee.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      },
    },
  });
};

// Create a User and linked Employee record atomically
export const createEmployeeWithUser = async ({
  name,
  email,
  password,
  role,
  employeeCode,
  phone,
  address,
  designation,
  salary,
  joinedDate,
}) => {
  const hashedPassword = await bcrypt.hash(password, 10);

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        role,
        isActive: true,
      },
    });

    return tx.employee.create({
      data: {
        employeeCode: employeeCode.trim(),
        phone: phone || null,
        address: address || null,
        designation: designation.trim(),
        salary: salary !== undefined && salary !== null ? salary : null,
        joinedDate: joinedDate ? new Date(joinedDate) : new Date(),
        userId: user.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
        },
      },
    });
  });
};

// Update employee details and optional user fields
export const updateEmployeeById = async (id, employeeData, userData) => {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.employee.findUnique({ where: { id } });
    if (!existing) return null;

    if (userData && Object.keys(userData).length > 0) {
      await tx.user.update({
        where: { id: existing.userId },
        data: userData,
      });
    }

    return tx.employee.update({
      where: { id },
      data: employeeData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
        },
      },
    });
  });
};

// Deactivate employee user account (soft delete)
export const deactivateEmployeeById = async (id) => {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.employee.findUnique({ where: { id } });
    if (!existing) return null;

    await tx.user.update({
      where: { id: existing.userId },
      data: { isActive: false },
    });

    return tx.employee.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
          },
        },
      },
    });
  });
};