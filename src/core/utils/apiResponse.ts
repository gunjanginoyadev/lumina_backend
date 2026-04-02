import { Response } from 'express';

export class ApiResponse {
  static success(
    res: Response,
    data: any = null,
    message: string = 'Success',
    statusCode: number = 200,
    meta: any = {}
  ) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      meta,
    });
  }

  static error(
    res: Response,
    message: string = 'Something went wrong',
    statusCode: number = 500,
  ) {
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }

  static created(
    res: Response,
    data: any = null,
    message: string = 'Resource created'
  ) {
    return this.success(res, data, message, 201);
  }

  static badRequest(
    res: Response,
    message: string = 'Bad request',
  ) {
    return this.error(res, message, 400);
  }

  /** Zod / field validation — 400 with structured issues */
  static validationError(
    res: Response,
    message: string = 'Validation failed',
    issues: Array<{ path: string; message: string }>
  ) {
    return res.status(400).json({
      success: false,
      message,
      error: { issues },
    });
  }

  static unauthorized(
    res: Response,
    message: string = 'Unauthorized'
  ) {
    return this.error(res, message, 401);
  }

  static notFound(
    res: Response,
    message: string = 'Resource not found'
  ) {
    return this.error(res, message, 404);
  }
}