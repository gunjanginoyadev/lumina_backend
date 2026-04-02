import type { PoolClient } from 'pg';
import { db } from '../../../config/dbClient';
import type { IRolesRepository } from './roles.repository.types';

export type RoleRow = {
  id: number;
  department_id: number;
  name: string;
  created_at: string;
  updated_at: string;
};

export class RolesRepository implements IRolesRepository {
  async createRole(client: PoolClient, payload: { departmentId: number; name: string }) {
    return client.query<RoleRow>(
      'INSERT INTO roles (department_id, name) VALUES ($1, $2) RETURNING *',
      [payload.departmentId, payload.name]
    );
  }

  async getRoleById(id: number) {
    return db.query<RoleRow>('SELECT * FROM roles WHERE id = $1', [id]);
  }

  async deleteRoleById(id: number) {
    return db.query('DELETE FROM roles WHERE id = $1', [id]);
  }

  async updateRoleById(
    client: PoolClient,
    id: number,
    payload: { departmentId?: number; name?: string }
  ) {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (payload.departmentId !== undefined) {
      fields.push(`department_id = $${index++}`);
      values.push(payload.departmentId);
    }

    if (payload.name !== undefined) {
      fields.push(`name = $${index++}`);
      values.push(payload.name);
    }

    if (fields.length === 0) {
      return client.query<RoleRow>('SELECT * FROM roles WHERE id = $1', [id]);
    }

    values.push(id);
    const query = `UPDATE roles SET ${fields.join(
      ', '
    )}, updated_at = CURRENT_TIMESTAMP WHERE id = $${index} RETURNING *`;

    return client.query<RoleRow>(query, values);
  }

  async listRoles(payload: {
    limit: number;
    offset: number;
    departmentId?: number;
    search?: string;
  }) {
    const where: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (payload.departmentId !== undefined) {
      where.push(`department_id = $${idx++}`);
      values.push(payload.departmentId);
    }

    if (payload.search) {
      where.push(`name LIKE $${idx++}`);
      values.push(`%${payload.search}%`);
    }

    values.push(payload.limit);
    const limitIdx = idx++;
    values.push(payload.offset);
    const offsetIdx = idx++;

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    return db.query<RoleRow>(
      `SELECT * FROM roles ${whereSql} ORDER BY id DESC LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      values
    );
  }

  async countRoles(payload: { departmentId?: number; search?: string }) {
    const where: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (payload.departmentId !== undefined) {
      where.push(`department_id = $${idx++}`);
      values.push(payload.departmentId);
    }

    if (payload.search) {
      where.push(`name ILIKE $${idx++}`);
      values.push(`%${payload.search}%`);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    return db.query<{ total: string }>(`SELECT COUNT(*)::text AS total FROM roles ${whereSql}`, values);
  }

  async findRoleNameConflict(departmentId: number, name: string, excludeRoleId?: number) {
    return db.query<{ id: number }>(
      `SELECT id FROM roles
       WHERE department_id = $1 AND name = $2
         AND ($3::int IS NULL OR id <> $3)
       LIMIT 1`,
      [departmentId, name, excludeRoleId ?? null]
    );
  }
}
