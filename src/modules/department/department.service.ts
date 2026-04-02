import { db } from "../../config/dbClient";
import { AppError } from "../../core/errors/AppError";
import { AddDepartmentSchema, UpdateDepartmentSchema } from "./departments.schemas";
import { Department, DepartmentRepository } from "./repositories/department.repository";
import { IDepartmentRepository } from "./repositories/department.repository.types";

export class DepartmentService {
    constructor(private readonly repo: IDepartmentRepository = new DepartmentRepository()) { }

    async addDepartment(payload: AddDepartmentSchema): Promise<Department> {
        const exist = await this.repo.getDepartmentFromName(payload.name.trim());
        if (exist.rows.length > 0) {
            throw new AppError(409, 'A department with this name already exists.');
        }
        const result = await this.repo.addDepartment(payload.name.trim(), payload.description.trim());
        const data = result.rows[0];

        return {
            id: data.id,
            name: data.name,
            description: data.description,
        };
    }

    async updateDepartment(id: String, payload: UpdateDepartmentSchema): Promise<Department> {
        const exist = await this.repo.getDepartmentFromId(id);
        if (exist.rows.length === 0) {
            throw new AppError(404, 'Department not found.');
        }

        const data = await db.transaction(async (client) => {
            if (payload.name !== undefined) {
                const nameTaken = await this.repo.getDepartmentFromName(payload.name.trim());
                if (nameTaken.rows.length > 0 && String(nameTaken.rows[0].id) !== String(id)) {
                    throw new AppError(409, 'A department with this name already exists.');
                }
            }

            const result = await this.repo.updateDepartmentFromId(
                client,
                Number(id),
                payload.name !== undefined ? payload.name.trim() : undefined,
                payload.description !== undefined ? payload.description.trim() : undefined
            );
            const data = result.rows[0];
            return data;
        });
        return {
            id: data.id,
            name: data.name,
            description: data.description,
        };
    }

    async deleteDepartment(id: String): Promise<{ message: String }> {
        const exist = await this.repo.getDepartmentFromId(id);
        if (exist.rows.length === 0) {
            throw new AppError(404, 'Department not found.');
        }
        await this.repo.deleteDepartmentFromId(Number(id));

        return {
            "message": "Department deleted successfully."
        };
    }

    async getAllDepartments(page: number, limit: number): Promise<{
        data: Department[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }> {
        const [listRes, countRes] = await Promise.all([
            this.repo.getDepartments(page, limit),
            this.repo.countDepartments(),
        ]);

        const total = Number(countRes.rows[0]?.total ?? 0);
        const totalPages = Math.max(1, Math.ceil(total / limit));

        return {
            data: listRes.rows,
            meta: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1,
            },
        };
    }

    async getDepartmentFromId(id: String): Promise<Department> {
        const result = await this.repo.getDepartmentFromId(id);
        if (result.rows.length === 0) {
            throw new AppError(404, 'Department not found.');
        }
        return result.rows[0];
    }
}