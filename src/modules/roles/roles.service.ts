import { AppError } from '../../core/errors/AppError';
import { db } from '../../config/dbClient';
import type { CreateRoleBody, ListRolesQuery, UpdateRoleBody } from './roles.schemas';
import { RolesRepository } from './repositories/roles.repository';
import type { IRolesRepository } from './repositories/roles.repository.types';
import { DepartmentRepository } from '../department/repositories/department.repository';
import type { IDepartmentRepository } from '../department/repositories/department.repository.types';

export type Role = {
  id: number;
  departmentId: number;
  name: string;
  createdAt: string;
  updatedAt: string;
};

function toRole(row: any): Role {
  return {
    id: row.id,
    departmentId: row.department_id,
    name: row.name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class RolesService {
  constructor(
    private readonly repo: IRolesRepository = new RolesRepository(),
    private readonly departmentRepo: IDepartmentRepository = new DepartmentRepository()
  ) {}

  private async assertDepartmentExists(departmentId: number): Promise<void> {
    const res = await this.departmentRepo.getDepartmentFromId(String(departmentId));
    if (res.rows.length === 0) {
      throw new AppError(404, 'Department not found for the given id.');
    }
  }

  private async assertRoleNameUniqueInDepartment(
    departmentId: number,
    name: string,
    excludeRoleId?: number
  ): Promise<void> {
    const conflict = await this.repo.findRoleNameConflict(departmentId, name, excludeRoleId);
    if (conflict.rows.length > 0) {
      throw new AppError(
        409,
        'A role with this name already exists in this department.'
      );
    }
  }

  async createRole(payload: CreateRoleBody): Promise<Role> {
    await this.assertDepartmentExists(payload.departmentId);
    await this.assertRoleNameUniqueInDepartment(payload.departmentId, payload.name);

    const created = await db.transaction(async (client) => {
      const res = await this.repo.createRole(client, payload);
      return res.rows[0];
    });

    if (!created) throw new AppError(500, 'Role creation failed.');
    return toRole(created);
  }

  async getRoleById(id: number): Promise<Role> {
    const res = await this.repo.getRoleById(id);
    const row = res.rows[0];
    if (!row) throw new AppError(404, 'Role not found.');
    return toRole(row);
  }

  async deleteRoleById(id: number): Promise<void> {
    const exists = await this.repo.getRoleById(id);
    if (exists.rows.length === 0) throw new AppError(404, 'Role not found.');
    await this.repo.deleteRoleById(id);
  }

  async updateRoleById(id: number, payload: UpdateRoleBody): Promise<Role> {
    const existingRes = await this.repo.getRoleById(id);
    const existing = existingRes.rows[0];
    if (!existing) {
      throw new AppError(404, 'Role not found.');
    }

    const nextDepartmentId = payload.departmentId ?? existing.department_id;
    const nextName = payload.name ?? existing.name;

    await this.assertDepartmentExists(nextDepartmentId);
    await this.assertRoleNameUniqueInDepartment(nextDepartmentId, nextName, id);

    const updated = await db.transaction(async (client) => {
      const res = await this.repo.updateRoleById(client, id, payload);
      return res.rows[0];
    });

    if (!updated) throw new AppError(404, 'Role not found.');
    return toRole(updated);
  }

  async listRoles(query: ListRolesQuery): Promise<{
    data: Role[];
    meta: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    if (query.departmentId !== undefined) {
      await this.assertDepartmentExists(query.departmentId);
    }

    const offset = query.limit * (query.page - 1);

    const [listRes, countRes] = await Promise.all([
      this.repo.listRoles({
        limit: query.limit,
        offset,
        departmentId: query.departmentId,
        search: query.search,
      }),
      this.repo.countRoles({ departmentId: query.departmentId, search: query.search }),
    ]);

    const total = Number(countRes.rows[0]?.total ?? 0);
    const totalPages = Math.max(1, Math.ceil(total / query.limit));

    return {
      data: listRes.rows.map(toRole),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
        hasNext: query.page < totalPages,
        hasPrev: query.page > 1,
      },
    };
  }
}

