import { Router } from 'express';
import { validateBody } from '../../core/middleware/validate';
import { AuthController } from './auth.controller';
import { loginBodySchema, refreshTokenBodySchema, registerBodySchema } from './auth.schemas';
import { AuthService } from './auth.service';
import { AuthRepository } from './repositories/auth.repository';
import type { IAuthRepository } from './repositories/auth.repository.types';
import { authValidator } from '../../core/middleware/auth_validator';

export function createAuthRouter(deps?: { repo?: IAuthRepository }) {
  const router = Router();
  const repo = deps?.repo ?? new AuthRepository();
  const service = new AuthService(repo);
  const controller = new AuthController(service);

  router.post(
    '/login',
    validateBody(loginBodySchema),
    controller.login.bind(controller)
  );
  router.post(
    '/register',
    validateBody(registerBodySchema),
    controller.register.bind(controller)
  );
  router.post(
    '/refresh-token',
    validateBody(refreshTokenBodySchema),
    controller.refreshToken.bind(controller)
  );
  
  router.get(
    '/user',
    authValidator,
    controller.getUser.bind(controller)
  );

  return router;
}

export default createAuthRouter();

