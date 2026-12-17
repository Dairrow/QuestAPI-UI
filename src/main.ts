import { clearSession, getSession, sessionEvents, setProfile } from './api/session';
import { getProfile } from './api/users';
import { ApiError } from './types/api';
import { UserRole } from './types/models';
import { showLogin } from './ui/pages/login';
import './style.css';

const root = document.querySelector<HTMLElement>('#app')!;

function openLogin(notice = ''): void {
  history.replaceState(null, '', '#/login');
  document.title = 'Вход · Каталог квестов';
  showLogin(root, () => void loadProfile(), notice);
}

function action(label: string, handler: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', handler);
  return button;
}

async function loadProfile(): Promise<void> {
  const session = getSession();
  if (!session) return;
  history.replaceState(null, '', '#/');
  document.title = 'Каталог квестов';
  const heading = document.createElement('h1');
  heading.textContent = 'Каталог квестов';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.textContent = 'Загружаем профиль…';
  const logout = action('Выйти', () => {
    clearSession();
    openLogin();
  });
  root.replaceChildren(heading, status, logout);
  try {
    const profile = await getProfile(session.userId);
    if (getSession() !== session) return;
    if (profile.id !== session.userId) throw new Error('Профиль не соответствует сессии.');
    setProfile(session, profile);
    status.textContent = profile.role === UserRole.Admin
      ? `Администратор: ${profile.username}. Доступ к каталогу разрешён.`
      : `${profile.username}, для доступа к каталогу требуется роль администратора.`;
  } catch (error) {
    if (getSession() !== session) return;
    status.textContent = error instanceof ApiError && error.status === 403
      ? 'Доступ к профилю запрещён.'
      : 'Не удалось загрузить профиль.';
    logout.before(action('Повторить', () => void loadProfile()));
  }
}

sessionEvents.addEventListener('expired', () => openLogin('Сессия истекла. Войдите снова.'));
openLogin();
