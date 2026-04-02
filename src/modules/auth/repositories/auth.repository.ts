import type { PoolClient, QueryResult } from 'pg';
import { db } from '../../../config/dbClient';
import type { IAuthRepository } from './auth.repository.types';

export type AuthUserRow = {
  id: number;
  work_email: string;
  password: string;
};

export type RefreshTokenRow = {
  id: number;
  work_email: string;
  refresh_token: string | null;
};

export type CreatedUserRow = {
  id: number;
  work_email: string;
};

export type UserRow = {
  id: number;
  first_name: string;
  last_name: string;
  work_email: string;
  refresh_token: string;
  created_at: Date;
  updated_at: Date;
};

export class AuthRepository implements IAuthRepository {
  getUserById(id: number): Promise<QueryResult> {
    return db.query<UserRow>(
      'SELECT id, first_name, last_name, work_email, refresh_token, created_at, updated_at FROM users WHERE id = $1 LIMIT 1',
      [id]
    );
  }

  async findAuthUserByEmail(email: string) {
    return db.query<AuthUserRow>(
      'SELECT id, work_email, password FROM users WHERE work_email = $1 LIMIT 1',
      [email]
    );
  }

  async emailExists(client: PoolClient, email: string) {
    return client.query('SELECT 1 FROM users WHERE work_email = $1 LIMIT 1', [
      email,
    ]);
  }

  async createUser(
    client: PoolClient,
    payload: { firstName: string; lastName: string; email: string; password: string }
  ) {
    return client.query<CreatedUserRow>(
      'INSERT INTO users (first_name, last_name, work_email, password) VALUES ($1, $2, $3, $4) RETURNING id, work_email',
      [payload.firstName, payload.lastName, payload.email, payload.password]
    );
  }

  async setOrUpdateRefreshTokenFromId(
    client: PoolClient,
    id: number,
    refreshToken: string
  ) {
    return client.query(
      'UPDATE users SET refresh_token = $1 WHERE id = $2',
      [refreshToken, id]
    );
  }

  async findAuthUserRefreshTokenById(id: number): Promise<RefreshTokenRow | null> {
    const result = await db.query<RefreshTokenRow>(
      'SELECT id, work_email, refresh_token FROM users WHERE id = $1 LIMIT 1',
      [id]
    );
    return result.rows[0] ?? null;
  }
}

