import { Router } from "express";
import { create, getAll, getById, remove, update } from "../controllers/employeeController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import {
  validateCreateEmployee,
  validateUpdateEmployee,
} from "../validators/employeeValidator.js";

const router = Router();

// Restrict employee management to authorized leadership/HR roles
router.use(protect, authorize("SUPER_ADMIN", "MANAGER", "HR_ADMIN"));

router.get("/", getAll);
router.get("/:id", getById);
router.post("/", authorize("SUPER_ADMIN", "HR_ADMIN"), validateCreateEmployee, create);
router.patch("/:id", validateUpdateEmployee, update);
router.delete("/:id", authorize("SUPER_ADMIN", "HR_ADMIN"), remove);

export default router;