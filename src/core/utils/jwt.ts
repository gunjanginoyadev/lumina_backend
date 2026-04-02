import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';
import { Env } from '../../config/env';

export type AccessTokenPayload = {
  id: string; // user id
  email: string;
};

export function signAccessToken(payload: AccessTokenPayload) {
  const secret: Secret = Env.JWT_SECRET;
  const options: SignOptions = {
    expiresIn: Env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, secret, options);
}

export type RefreshTokenPayload = {
  id: string;
  email: string;
};

export function signRefreshToken(payload: RefreshTokenPayload) {
  const secret: Secret = Env.JWT_SECRET;
  const options: SignOptions = {
    expiresIn: Env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, secret, options);
}

export function verifyToken(
  token: string
): AccessTokenPayload | RefreshTokenPayload {
  try {
    const raw = token.startsWith('Bearer ') ? token.slice('Bearer '.length) : token;
    const decoded = jwt.verify(raw, Env.JWT_SECRET);

    // Ensure it's an object (not string)
    if (typeof decoded !== 'object' || decoded === null) {
      throw new Error('Invalid token payload');
    }

    const maybe = decoded as Record<string, unknown>;
    const email = typeof maybe.email === 'string' ? maybe.email : undefined;
    const id =
      typeof maybe.id === 'string'
        ? maybe.id
        : typeof maybe.sub === 'string'
          ? maybe.sub
          : undefined;

    if (email && id) return { id, email };

    throw new Error('Invalid token structure');
  } catch (error) {
    throw new Error('Token verification failed');
  }
}