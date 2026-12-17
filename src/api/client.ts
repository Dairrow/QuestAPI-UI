import { ApiError } from '../types/api';
import { expireSession, getSession } from './session';

interface RequestOptions extends Omit<RequestInit, 'body'> {
  json?: unknown;
  authenticated?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function responseError(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  const errors: Record<string, string[]> = {};
  if (isRecord(body) && isRecord(body.errors)) {
    for (const [field, messages] of Object.entries(body.errors)) {
      if (Array.isArray(messages) && messages.every(m => typeof m === 'string')) {
        errors[field] = messages;
      }
    }
  }
  const message = isRecord(body) ? body.Message ?? body.message ?? body.title : null;
  return new ApiError(response.status,
    typeof message === 'string' ? message : `Ошибка запроса (HTTP ${response.status}).`, errors);
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { json, authenticated = true, ...init } = options;
  const session = authenticated ? getSession() : null;
  const headers = new Headers(init.headers);
  if (authenticated && !session) throw new ApiError(401, 'Требуется вход.');
  if (session) headers.set('Authorization', `Bearer ${session.accessToken}`);
  if (json !== undefined) headers.set('Content-Type', 'application/json');

  let response: Response;
  try {
    response = await fetch(`/api${path}`, { ...init, headers, body: JSON.stringify(json) });
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new ApiError(0, 'Нет связи с сервером. Проверьте подключение и повторите запрос.');
  }
  if (response.status === 401 && session) expireSession(session);
  if (!response.ok) throw await responseError(response);
  if (response.status === 204) return undefined as T;
  return await response.json() as T;
}
