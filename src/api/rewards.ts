import { request } from './client';
import type { RewardOption } from '../types/models';

export function getReward(id: number, signal: AbortSignal): Promise<RewardOption> {
  return request('/rewards/' + id, { signal });
}

export function listRewards(signal: AbortSignal): Promise<RewardOption[]> {
  return request('/rewards', { signal });
}
