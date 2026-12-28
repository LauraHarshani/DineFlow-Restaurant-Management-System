import bcrypt from "bcryptjs";
import prisma from "../src/config/database.js";

// Seed a default SUPER_ADMIN account and linked Employee profile
async function main() {
  const email = "admin@dineflow.lk";
  const password = "AdminPassword123!";
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "System Admin",
      email,
      password: hashedPassword,
      role: "SUPER_ADMIN",
      isActive: true,
      employee: {
        create: {
          employeeCode: "EMP-0001",
          designation: "Restaurant Owner",
          phone: "0770000000",
        },
      },
    },
  });

  console.log("Seeded SUPER_ADMIN user:", user.email);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });