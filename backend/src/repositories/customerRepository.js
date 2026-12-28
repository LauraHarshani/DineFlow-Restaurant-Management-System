import prisma from "../config/database.js";

// Create a new customer record
export const createCustomer = async (data) => {
  return prisma.customer.create({
    data,
  });
};

// Find a customer by email
export const findCustomerByEmail = async (email) => {
  return prisma.customer.findUnique({
    where: { email },
  });
};

// Find a customer by ID
export const findCustomerById = async (id) => {
  return prisma.customer.findUnique({
    where: { id: Number(id) },
  });
};

// List customers with pagination and search
export const findAllCustomers = async ({ page = 1, limit = 10, search = "" }) => {
  const skip = (page - 1) * limit;
  const where = search
    ? {
        OR: [
          { fullName: { contains: search } },
          { email: { contains: search } },
          { phone: { contains: search } },
        ],
      }
    : {};

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.customer.count({ where }),
  ]);

  return { customers, total };
};

// Update a customer by ID
export const updateCustomerById = async (id, data) => {
  return prisma.customer.update({
    where: { id: Number(id) },
    data,
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

// Delete a customer by ID
export const deleteCustomerById = async (id) => {
  return prisma.customer.delete({
    where: { id: Number(id) },
  });
};