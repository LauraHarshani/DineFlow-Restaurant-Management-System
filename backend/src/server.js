import app from "./app.js";
import { env } from "./config/env.js";
import prisma from "./config/database.js";

// Start Express server and verify database connection
const startServer = async () => {
  try {
    await prisma.$connect();
    console.log("✅ Connected to MySQL database (dineflow_db)");

    app.listen(env.port, () => {
      console.log(`🚀 DineFlow server running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();