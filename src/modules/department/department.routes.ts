import express from "express";
import { authValidator } from "../../core/middleware/auth_validator";
import { validateBody, validateQuery } from "../../core/middleware/validate";
import { addDepartmentSchema, updateDepartmentSchema } from "./departments.schemas";
import { IDepartmentRepository } from "./repositories/department.repository.types";
import { DepartmentRepository } from "./repositories/department.repository";
import { DepartmentController } from "./department.controller";
import { DepartmentService } from "./department.service";
import { paginationSchema } from "../../core/middleware/validation_schemas";

const departmentRoutes = (deps?: { repo?: IDepartmentRepository }) => {
    const router = express.Router();
    const repo = deps?.repo ?? new DepartmentRepository();
    const controller = new DepartmentController(new DepartmentService(repo));

    router.post("/", authValidator, validateBody(addDepartmentSchema), controller.addDepartment.bind(controller));
    router.get("/", authValidator, validateQuery(paginationSchema), controller.getAllDepartments.bind(controller));
    router.get("/:id", authValidator, controller.getDepartmentFromId.bind(controller));
    router.patch("/:id", authValidator, validateBody(updateDepartmentSchema), controller.updateDepartments.bind(controller));
    router.delete("/:id", authValidator, controller.deleteDepartments.bind(controller));

    return router;
}

export default departmentRoutes();