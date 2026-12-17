import type { Quest } from '../types/models';
import { request } from './client';

export function listQuests(signal: AbortSignal): Promise<Quest[]> {
  return request('/quests', { signal });
}

export function getQuest(id: number, signal: AbortSignal): Promise<Quest> {
  return request('/quests/' + id, { signal });
}
