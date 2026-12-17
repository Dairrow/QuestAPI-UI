import type { Quest, QuestInput } from '../types/models';
import { request } from './client';

export function listQuests(signal: AbortSignal): Promise<Quest[]> {
  return request('/quests', { signal });
}

export function getQuest(id: number, signal: AbortSignal): Promise<Quest> {
  return request('/quests/' + id, { signal });
}

export function createQuest(input: QuestInput, signal: AbortSignal): Promise<Quest> {
  return request('/quests', { method: 'POST', json: input, signal });
}

export function updateQuest(id: number, input: QuestInput, signal: AbortSignal): Promise<Quest> {
  return request('/quests/' + id, { method: 'PUT', json: input, signal });
}

export function deleteQuest(id: number, signal: AbortSignal): Promise<void> {
  return request('/quests/' + id, { method: 'DELETE', signal });
}
