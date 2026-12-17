import type { UserProfile } from '../types/models';
import { request } from './client';

export function getProfile(userId: number): Promise<UserProfile> {
  return request<UserProfile>(`/users/${userId}`);
}
