import { UserRow } from '../modules/auth/repositories/auth.repository';

declare global {
  namespace Express {
    interface Request {
      id?: number;
      email?: string;
    }
  }
}