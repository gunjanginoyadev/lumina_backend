import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { ApiResponse } from '../utils/apiResponse';


function zodIssues(error: z.ZodError): Array<{ path: string; message: string }> {
  return error.issues.map((issue) => {
    return ({
      path: issue.path.length > 0 ? issue.path.join('.') : 'root',
      message: issue.message,
    });
  });
}

type ParseSource = 'body' | 'query' | 'params';

function validate<S extends z.ZodTypeAny>(
  schema: S,
  source: ParseSource
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction) => {
    const raw = source === 'body' ? req.body : source === 'query' ? req.query : req.params;
    const parsed = schema.safeParse(raw);

    if (!parsed.success) {
      return ApiResponse.validationError(
        res,
        'Validation failed',
        zodIssues(parsed.error)
      );
    }

    if (source === 'body') {
      req.body = parsed.data;
    } else {
      req.params = parsed.data as Request['params'];
    }

    return next();
  };
}

/** Validate `req.body` and replace it with the parsed (typed) value. */
export function validateBody<S extends z.ZodTypeAny>(schema: S) {
  return validate(schema, 'body');
}

/** Validate `req.query` (use `z.coerce` for numbers/booleans in query strings). */
export function validateQuery<S extends z.ZodTypeAny>(schema: S) {
  return validate(schema, 'query');
}

/** Validate `req.params`. */
export function validateParams<S extends z.ZodTypeAny>(schema: S) {
  return validate(schema, 'params');
}
