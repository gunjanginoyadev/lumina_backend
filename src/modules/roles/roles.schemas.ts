import { z } from 'zod';

export const createRoleBodySchema = z.object({
  departmentId: z.coerce.number().int().positive(),
  name: z.string('Role name is required').trim().min(1, 'Role name is required'),
});

export const updateRoleBodySchema = z
  .object({
    departmentId: z.coerce.number().int().positive().optional(),
    name: z.string().trim().min(1).optional(),
  })
  .refine(
    (data) => data.departmentId !== undefined || data.name !== undefined,
    { message: 'At least one of departmentId or name is required' }
  );

export const roleIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const listRolesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  departmentId: z.coerce.number().int().positive().optional(),
  search: z.string().trim().min(1).optional(),
});

export type CreateRoleBody = z.infer<typeof createRoleBodySchema>;
export type UpdateRoleBody = z.infer<typeof updateRoleBodySchema>;
export type RoleIdParams = z.infer<typeof roleIdParamsSchema>;
export type ListRolesQuery = z.infer<typeof listRolesQuerySchema>;
