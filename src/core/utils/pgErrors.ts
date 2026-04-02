import type { DatabaseError } from 'pg';

function isPgDatabaseError(err: unknown): err is DatabaseError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as DatabaseError).code === 'string'
  );
}

/**
 * Maps PostgreSQL errors to HTTP status + user-facing message.
 * Returns null if the error is not a known DB error we handle here.
 */
export function mapPgErrorToHttp(
  err: unknown
): { statusCode: number; message: string } | null {
  if (!isPgDatabaseError(err)) {
    return null;
  }

  // foreign_key_violation
  if (err.code === '23503') {
    return {
      statusCode: 400,
      message:
        'This operation cannot be completed because related records still exist or the referenced record does not exist.',
    };
  }

  // unique_violation
  if (err.code === '23505') {
    const constraint = err.constraint ?? '';
    if (
      constraint === 'users_work_email_key' ||
      constraint.includes('work_email')
    ) {
      return {
        statusCode: 409,
        message: 'An account with this email already exists.',
      };
    }
    if (
      constraint === 'roles_department_id_name_key' ||
      (constraint.includes('roles') && constraint.includes('department'))
    ) {
      return {
        statusCode: 409,
        message: 'A role with this name already exists in this department.',
      };
    }
    return {
      statusCode: 409,
      message: 'This value already exists.',
    };
  }

  return null;
}
