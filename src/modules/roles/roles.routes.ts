import express from 'express';
import { authValidator } from '../../core/middleware/auth_validator';
import { validateBody, validateParams, validateQuery } from '../../core/middleware/validate';
import {
  createRoleBodySchema,
  listRolesQuerySchema,
  roleIdParamsSchema,
  updateRoleBodySchema,
} from './roles.schemas';
import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';
import { RolesRepository } from './repositories/roles.repository';
import type { IRolesRepository } from './repositories/roles.repository.types';

export function createRolesRouter(deps?: { repo?: IRolesRepository }) {
  const router = express.Router();
  const repo = deps?.repo ?? new RolesRepository();
  const controller = new RolesController(new RolesService(repo));

  router.post('/', validateBody(createRoleBodySchema), authValidator, controller.createRole.bind(controller));
  router.get('/', validateQuery(listRolesQuerySchema), authValidator, controller.listRoles.bind(controller));
  router.get('/:id', validateParams(roleIdParamsSchema), authValidator, controller.getRoleById.bind(controller));
  router.patch(
    '/:id',
    validateParams(roleIdParamsSchema),
    validateBody(updateRoleBodySchema),
    authValidator,
    controller.updateRoleById.bind(controller)
  );
  router.delete('/:id', validateParams(roleIdParamsSchema), authValidator, controller.deleteRoleById.bind(controller));

  return router;
}

export default createRolesRouter();

