import { Env } from '../../config/env';
import { db } from '../../config/dbClient';
import { AppError } from '../../core/errors/AppError';
import { signAccessToken, signRefreshToken, verifyToken } from '../../core/utils/jwt';
import type { AuthResponse, LoginRequestBody, RegisterRequestBody } from './auth.types';
import bcrypt from 'bcryptjs';
import { AuthRepository, UserRow } from './repositories/auth.repository';
import type { IAuthRepository } from './repositories/auth.repository.types';
import { RefreshTokenBody } from './auth.schemas';
import { QueryResult } from 'pg';

export class AuthService {
  constructor(private readonly repo: IAuthRepository = new AuthRepository()) {}

  async login(payload: LoginRequestBody): Promise<AuthResponse> {
    const userRes = await this.repo.findAuthUserByEmail(payload.email);
    const user = userRes.rows[0];
    if (!user) {
      throw new AppError(401, 'Invalid email or password.');
    }

    const ok = await bcrypt.compare(payload.password, user.password);
    if (!ok) {
      throw new AppError(401, 'Invalid email or password.');
    }

    const accessToken = signAccessToken({
      id: String(user.id),
      email: user.work_email,
    });

    const refreshToken = signRefreshToken({
      id: String(user.id),
      email: user.work_email,
    });

    await db.transaction((client) =>
      this.repo.setOrUpdateRefreshTokenFromId(client, user.id, refreshToken)
    );

    return { accessToken, refreshToken };
  }

  async register(payload: RegisterRequestBody): Promise<AuthResponse> {
    const createdUser = await db.transaction(async (client) => {
      const userExist = await this.repo.emailExists(client, payload.email);

      if (userExist.rows.length > 0) {
        throw new AppError(
          409,
          'An account with this email already exists.'
        );
      }

      const hashedPassword = await bcrypt.hash(
        payload.password,
        Env.BCRYPT_SALT_ROUNDS
      );

      const user = await this.repo.createUser(client, {
        firstName: payload.firstName,
        lastName: payload.lastName,
        email: payload.email,
        password: hashedPassword,
      });

      return user.rows[0];
    });

    if (!createdUser) {
      throw new AppError(500, 'User creation failed.');
    }

    const accessToken = signAccessToken({
      id: String(createdUser.id),
      email: createdUser.work_email,
    });

    const refreshToken = signRefreshToken({
      id: String(createdUser.id),
      email: createdUser.work_email,
    });

    await db.transaction((client) =>
      this.repo.setOrUpdateRefreshTokenFromId(client, createdUser.id, refreshToken)
    );

    return {
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(payload: RefreshTokenBody): Promise<AuthResponse> {
    let decoded: { id: string; email: string };
    try {
      decoded = verifyToken(payload.refreshToken);
    } catch {
      throw new AppError(401, 'Invalid refresh token.');
    }

    const uid = Number(decoded.id);
    if (!Number.isFinite(uid) || uid <= 0) {
      throw new AppError(401, 'Invalid refresh token.');
    }

    const user = await this.repo.findAuthUserRefreshTokenById(uid);
    if (!user) {
      throw new AppError(401, 'Invalid refresh token.');
    }

    if (user.refresh_token == null || user.refresh_token !== payload.refreshToken) {
      throw new AppError(401, 'Invalid refresh token.');
    }

    const tokenEmail = decoded.email.trim().toLowerCase();
    const dbEmail = user.work_email.trim().toLowerCase();
    if (tokenEmail !== dbEmail) {
      throw new AppError(401, 'Invalid refresh token.');
    }

    const accessToken = signAccessToken({
      id: String(uid),
      email: user.work_email,
    });

    const refreshToken = signRefreshToken({
      id: String(uid),
      email: user.work_email,
    });

    await db.transaction((client) =>
      this.repo.setOrUpdateRefreshTokenFromId(client, uid, refreshToken)
    );
    return {
      accessToken,
      refreshToken,
    };
  }

  async getUserById(id: number): Promise<UserRow> {
    var result: QueryResult<UserRow> = await this.repo.getUserById(id);

    if(result.rows.length === 0) {
      throw new AppError(404, 'User not found.');
    }

    return result.rows[0] as UserRow;
  }
}