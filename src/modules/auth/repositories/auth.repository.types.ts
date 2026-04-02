import type { PoolClient } from 'pg';
import type { QueryResult } from 'pg';
import type { AuthUserRow, CreatedUserRow, RefreshTokenRow } from './auth.repository';

export interface IAuthRepository {
  findAuthUserByEmail(email: string): Promise<QueryResult<AuthUserRow>>;
 
  findAuthUserRefreshTokenById(id: number): Promise<RefreshTokenRow | null>;
  
  emailExists(client: PoolClient, email: string): Promise<QueryResult>;
  
  createUser(
    client: PoolClient,
    payload: { firstName: string; lastName: string; email: string; password: string }
  ): Promise<QueryResult<CreatedUserRow>>;
  
  setOrUpdateRefreshTokenFromId(
    client: PoolClient,
    id: number,
    refreshToken: string
  ): Promise<QueryResult>;

  getUserById(
    id: number,
  ): Promise<QueryResult>;
}

