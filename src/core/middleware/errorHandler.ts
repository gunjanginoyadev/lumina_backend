import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/AppError';
import { ApiResponse } from '../utils/apiResponse';
import { mapPgErrorToHttp } from '../utils/pgErrors';

// Not-found handler for unknown routes
export function notFoundHandler(_req: Request, res: Response, _next: NextFunction) {
  ApiResponse.notFound(res);
}

// Centralized error handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error(err);

  if (err instanceof AppError) {
    return ApiResponse.error(res, err.message, err.statusCode);
  }

  const pgMapped = mapPgErrorToHttp(err);
  if (pgMapped) {
    return ApiResponse.error(res, pgMapped.message, pgMapped.statusCode);
  }

  const message =
    err instanceof Error ? err.message : 'Something went wrong';

  return ApiResponse.error(
    res,
    message,
    500
  );
};