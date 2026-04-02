import { Request, Response, NextFunction } from "express";
import { DepartmentService } from "./department.service";
import { ApiResponse } from "../../core/utils/apiResponse";
import { AddDepartmentSchema } from "./departments.schemas";
import { paginationSchema } from "../../core/middleware/validation_schemas";

export class DepartmentController {
    constructor(private readonly departmentService: DepartmentService) { }

    async addDepartment(req: Request<unknown, unknown, AddDepartmentSchema>, res: Response, next: NextFunction) {
        try {
            const result = await this.departmentService.addDepartment(
                req.body
            );
            ApiResponse.success(res, result);
        } catch (err) {
            next(err);
        }
    }

    async getAllDepartments(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const { page, limit } = paginationSchema.parse(req.query);
            const result = await this.departmentService.getAllDepartments(page, limit);
            ApiResponse.success(res, result.data, undefined, undefined, result.meta);
        } catch (err) {
            next(err);
        }
    }

    async getDepartmentFromId(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const id = req.params['id'] as String;
            const result = await this.departmentService.getDepartmentFromId(id);
            ApiResponse.success(res, result);
        } catch (err) {
            next(err);
        }
    }

    async updateDepartments(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const id = req.params['id'] as String;
            const result = await this.departmentService.updateDepartment(id, req.body);
            ApiResponse.success(res, result);
        } catch (err) {
            next(err);
        }
    }

    async deleteDepartments(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const id = req.params['id'] as String;
            const result = await this.departmentService.deleteDepartment(id);
            ApiResponse.success(res, result.message);
        } catch (err) {
            next(err);
        }
    }
}