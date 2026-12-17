import { clearSession, getSession, sessionEvents, setProfile } from './api/session';
import { getProfile } from './api/users';
import { createRouter, routeUrl, type RouteContext } from './router/router';
import { ApiError } from './types/api';
import { UserRole } from './types/models';
import { link, pageTitle } from './ui/components/navigation';
import { errorBox, loading } from './ui/components/states';
import { showLogin } from './ui/pages/login';
import { showQuests } from './ui/pages/quests';
import './style.css';

const root = document.querySelector<HTMLElement>('#app')!;
const router = createRouter(render);

function openLogin(notice = '', returnTo = '/'): void {
  router.navigate(routeUrl('/login'), true, { notice, returnTo });
}

async function render(context: RouteContext): Promise<void> {
  const { route, signal } = context;
  const session = getSession();
  if (route.name === 'notFound') {
    const heading = pageTitle('404 — Страница не найдена');
    root.replaceChildren(heading, link('К каталогу', '/'));
    heading.focus();
    return;
  }
  if (route.name === 'login') {
    const state = history.state;
    const destination = routeUrl(state?.returnTo ?? '/');
    if (session) {
      router.navigate(destination, true);
      return;
    }
    document.title = 'Вход · QuestAPI';
    showLogin(root, () => router.navigate(destination, true), state?.notice ?? '', signal);
    return;
  }
  if (!session) {
    openLogin('', context.path);
    return;
  }

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Основная навигация');
  const logout = document.createElement('button');
  logout.type = 'button';
  logout.textContent = 'Выйти';
  logout.addEventListener('click', () => {
    clearSession();
    openLogin();
  });
  nav.append(logout);
  const content = document.createElement('section');
  root.replaceChildren(nav, content);
  try {
    let profile = session.profile;
    if (!profile) {
      content.append(loading('Загружаем профиль…'));
      profile = await getProfile(session.userId, signal);
      if (signal.aborted) return;
      if (profile.id !== session.userId) throw new Error('Профиль не соответствует сессии.');
      setProfile(session, profile);
      content.replaceChildren();
    }
    if (profile.role !== UserRole.Admin) {
      const heading = pageTitle('Доступ ограничен');
      const message = document.createElement('p');
      message.textContent = `${profile.username}, для доступа к каталогу требуется роль администратора.`;
      content.append(heading, message);
      heading.focus();
      return;
    }
    nav.prepend(link('Каталог', '/'), link('Создать квест', '/create'));
    const account = document.createElement('p');
    account.textContent = `Администратор: ${profile.username}`;
    root.insertBefore(account, nav);
    await showQuests(content, context);
    if (!signal.aborted) content.querySelector('h1')?.focus();
  } catch (error) {
    if (signal.aborted) return;
    const missing = error instanceof ApiError && error.status === 404;
    const heading = pageTitle(missing ? '404 — Запись не найдена' : 'Ошибка загрузки');
    const message = error instanceof ApiError && error.status === 403
      ? 'Недостаточно прав для этого запроса.'
      : error instanceof Error ? error.message : 'Не удалось получить данные.';
    content.replaceChildren(heading, errorBox(message, router.refresh), link('К каталогу', '/'));
    heading.focus();
  }
}

sessionEvents.addEventListener('expired', () => openLogin('Сессия истекла. Войдите снова.'));
router.refresh();
