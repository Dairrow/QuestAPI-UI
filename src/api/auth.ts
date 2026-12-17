import type { AuthResponse, LoginRequest } from '../types/models';
import { request } from './client';
import { startSession } from './session';

export async function login(credentials: LoginRequest): Promise<void> {
  const { userId, accessToken } = await request<AuthResponse>('/auth/login', {
    method: 'POST',
    authenticated: false,
    json: credentials,
  });
  startSession(userId, accessToken);
}
