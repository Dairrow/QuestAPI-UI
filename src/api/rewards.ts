import { request } from './client';

export function getReward(id: number, signal: AbortSignal): Promise<{ id: number; name: string }> {
  return request('/rewards/' + id, { signal });
}
