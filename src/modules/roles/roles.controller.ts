import type { NextFunction, Request, Response } from 'express';
import { ApiResponse } from '../../core/utils/apiResponse';
import {
  createRoleBodySchema,
  listRolesQuerySchema,
  roleIdParamsSchema,
  updateRoleBodySchema,
} from './roles.schemas';
import { RolesService } from './roles.service';

export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  async createRole(req: Request, res: Response, next: NextFunction) {
    try {
      const body = createRoleBodySchema.parse(req.body);
      const result = await this.rolesService.createRole(body);
      ApiResponse.success(res, result, 'Role created', 201);
    } catch (err) {
      next(err);
    }
  }

  async listRoles(req: Request, res: Response, next: NextFunction) {
    try {
      const query = listRolesQuerySchema.parse(req.query);
      const result = await this.rolesService.listRoles(query);
      ApiResponse.success(res, result.data, undefined, undefined, result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getRoleById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = roleIdParamsSchema.parse(req.params);
      const result = await this.rolesService.getRoleById(id);
      ApiResponse.success(res, result);
    } catch (err) {
      next(err);
    }
  }

  async updateRoleById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = roleIdParamsSchema.parse(req.params);
      const body = updateRoleBodySchema.parse(req.body);
      const result = await this.rolesService.updateRoleById(id, body);
      ApiResponse.success(res, result, 'Role updated');
    } catch (err) {
      next(err);
    }
  }

  async deleteRoleById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = roleIdParamsSchema.parse(req.params);
      await this.rolesService.deleteRoleById(id);
      ApiResponse.success(res, null, 'Role deleted');
    } catch (err) {
      next(err);
    }
  }
}

