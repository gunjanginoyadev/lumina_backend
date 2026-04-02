import type { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import type { LoginRequestBody, RegisterRequestBody } from './auth.types';
import { ApiResponse } from '../../core/utils/apiResponse';
import { RefreshTokenBody } from './auth.schemas';

export class AuthController {
  constructor(private readonly authService: AuthService) { }

  async login(req: Request<unknown, unknown, LoginRequestBody>, res: Response, next: NextFunction) {
    try {
      const result = await this.authService.login(req.body);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  async register(req: Request<unknown, unknown, RegisterRequestBody>, res: Response, next: NextFunction) {
    try {
      const result = await this.authService.register(req.body);
      ApiResponse.success(res, result);
    } catch (err) {
      next(err);
    }
  }

  async refreshToken(req: Request<unknown, unknown, RefreshTokenBody>, res: Response, next: NextFunction) {
    try {
      const result = await this.authService.refreshToken(req.body);
      ApiResponse.success(res, result);
    } catch (err) {
      next(err);
    }
  }

  async getUser(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await this.authService.getUserById(Number(req.id));
      ApiResponse.success(res, result);
    } catch (err) {
      next(err);
    }
  }
}

