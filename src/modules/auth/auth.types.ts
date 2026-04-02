export type { LoginBody as LoginRequestBody, RegisterBody as RegisterRequestBody } from './auth.schemas';

export interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
}

export interface RefreshTokenResponse {
  id: Number;
  refreshToken: string;
}
