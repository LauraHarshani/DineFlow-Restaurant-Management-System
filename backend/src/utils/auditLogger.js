import prisma from "../config/database.js";

// Record user activity and security events for auditability
export const logAuditEvent = async ({
  userId = null,
  action,
  entity,
  entityId = null,
  metadata = null,
  req = null,
}) => {
  try {
    const ipAddress =
      req?.headers?.["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req?.ip ||
      null;

    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId: entityId !== null ? String(entityId) : null,
        metadata: metadata ?? undefined,
        ipAddress,
      },
    });
  } catch (err) {
    console.error("Audit log failed:", err.message);
  }
};