import type { UserProfile } from '../types/models';

interface Session {
  accessToken: string;
  userId: number;
  profile?: UserProfile;
}

let current: Session | null = null;
let timer: number | undefined;
export const sessionEvents = new EventTarget();

export function getSession(): Readonly<Session> | null {
  return current;
}

export function clearSession(): void {
  window.clearTimeout(timer);
  current = null;
}

export function expireSession(session: Readonly<Session>): void {
  if (current !== session) return;
  clearSession();
  sessionEvents.dispatchEvent(new Event('expired'));
}

export function startSession(userId: number, accessToken: string): void {
  // exp only schedules the UI transition. QuestAPI verifies the token and role.
  const payload = accessToken.split('.')[1];
  if (!payload) throw new Error('Сервер вернул некорректный токен.');
  const claims: unknown = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
  if (typeof claims !== 'object' || !claims || !('exp' in claims) ||
      typeof claims.exp !== 'number' || !Number.isFinite(claims.exp)) {
    throw new Error('В токене отсутствует срок действия.');
  }

  clearSession();
  const session: Session = { userId, accessToken };
  current = session;
  timer = window.setTimeout(() => expireSession(session), Math.max(0, claims.exp * 1000 - Date.now()));
}

export function setProfile(session: Readonly<Session>, profile: UserProfile): void {
  if (current === session && profile.id === session.userId) current.profile = profile;
}
