import type { AuthResponse, LoginRequest } from '../types/models';
import { request } from './client';
import { startSession } from './session';

export async function login(credentials: LoginRequest, signal: AbortSignal): Promise<void> {
  const { userId, accessToken } = await request<AuthResponse>('/auth/login', {
    method: 'POST',
    authenticated: false,
    json: credentials,
    signal,
  });
  if (!signal.aborted) startSession(userId, accessToken);
}
