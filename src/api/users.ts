import type { UserProfile } from '../types/models';
import { request } from './client';

export function getProfile(userId: number, signal: AbortSignal): Promise<UserProfile> {
  return request<UserProfile>(`/users/${userId}`, { signal });
}
