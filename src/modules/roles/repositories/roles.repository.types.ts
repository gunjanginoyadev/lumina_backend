import type { PoolClient, QueryResult } from 'pg';
import type { RoleRow } from './roles.repository';

export interface IRolesRepository {
  createRole(client: PoolClient, payload: { departmentId: number; name: string }): Promise<QueryResult<RoleRow>>;
  getRoleById(id: number): Promise<QueryResult<RoleRow>>;
  deleteRoleById(id: number): Promise<QueryResult>;
  updateRoleById(
    client: PoolClient,
    id: number,
    payload: { departmentId?: number; name?: string }
  ): Promise<QueryResult<RoleRow>>;
  listRoles(payload: {
    limit: number;
    offset: number;
    departmentId?: number;
    search?: string;
  }): Promise<QueryResult<RoleRow>>;
  countRoles(payload: { departmentId?: number; search?: string }): Promise<QueryResult<{ total: string }>>;
  /** Another role (same department + name), optionally excluding one id (for updates). */
  findRoleNameConflict(
    departmentId: number,
    name: string,
    excludeRoleId?: number
  ): Promise<QueryResult<{ id: number }>>;
}
