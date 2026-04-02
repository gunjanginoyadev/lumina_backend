import dotenv from 'dotenv';

dotenv.config();

export const Env = {
  PORT: Number(process.env.PORT || 5000),
  DB_PORT: Number(process.env.DB_PORT || 5432),
  DB_HOST: String(process.env.DB_HOST || 'localhost'),
  DB_NAME: String(process.env.DB_NAME || 'lumina'),
  DB_USER: String(process.env.DB_USER || 'postgres'),
  DB_PASS: String(process.env.DB_PASS || '123456'),
  JWT_SECRET: String(process.env.JWT_SECRET || '123456'),
  JWT_EXPIRES_IN: String(process.env.JWT_EXPIRES_IN || '15m'),
  BCRYPT_SALT_ROUNDS: Number(process.env.BCRYPT_SALT_ROUNDS || 10),
  JWT_REFRESH_EXPIRES_IN: String(process.env.JWT_REFRESH_EXPIRES_IN || '7d'),
};