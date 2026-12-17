import { deleteQuest, getQuest } from '../../api/quests';
import { getReward } from '../../api/rewards';
import { ApiError } from '../../types/api';
import { pageFromPath, withPage } from '../../services/catalog';
import type { RouteContext } from '../../router/router';
import { link, pageTitle } from '../components/navigation';
import { errorBox, loading } from '../components/states';

import { difficultyNames, type Quest } from '../../types/models';
const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long' });

function field(list: HTMLElement, label: string, value: string): HTMLElement {
  const term = document.createElement('dt');
  term.textContent = label;
  const description = document.createElement('dd');
  description.textContent = value;
  list.append(term, description);
  return description;
}

function deleteAction(quest: Quest, signal: AbortSignal, openCatalog: () => void): HTMLElement {
  const section = document.createElement('div');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'delete-quest';
  button.textContent = 'Удалить квест';
  const message = document.createElement('p');
  message.setAttribute('role', 'alert');
  section.append(button, message);
  button.addEventListener('click', async () => {
    if (button.disabled || !window.confirm(`Удалить квест «${quest.title}»?`)) return;
    button.disabled = true;
    button.textContent = 'Удаляем…';
    message.textContent = '';
    try {
      await deleteQuest(quest.id, signal);
      if (!signal.aborted) openCatalog();
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof ApiError && error.status === 404) {
        openCatalog();
        return;
      }
      message.textContent = error instanceof ApiError && error.status === 403
        ? 'Недостаточно прав для удаления этого квеста.'
        : 'Не удалось подтвердить удаление. Откройте каталог и проверьте, остался ли квест, перед повторной попыткой.';
    } finally {
      button.disabled = false;
      button.textContent = 'Удалить квест';
    }
  });
  return section;
}

export async function showQuests(content: HTMLElement, { route, path, signal }: RouteContext,
  retry: () => void, openCatalog: () => void): Promise<void> {
  const page = pageFromPath(path);
  if (route.name === 'detail') {
    content.append(pageTitle('Карточка квеста'), loading('Загружаем квест…'));
    const quest = await getQuest(route.id, signal);
    if (signal.aborted) return;
    const description = document.createElement('p');
    description.textContent = quest.description;
    const fields = document.createElement('dl');
    field(fields, 'Сложность', difficultyNames[quest.difficulty - 1] ?? 'Неизвестная');
    const reward = field(fields, 'Награда', 'Без награды');
    const date = new Date(quest.createdAt);
    field(fields, 'Дата создания', Number.isNaN(date.getTime()) ? 'Неизвестна' : dateFormat.format(date));
    content.replaceChildren(pageTitle(quest.title), description, fields,
      link('Редактировать', withPage('/edit/' + quest.id, page)), deleteAction(quest, signal, openCatalog));
    if (quest.rewardId !== null) {
      reward.replaceChildren(loading('Загружаем награду…'));
      try {
        const result = await getReward(quest.rewardId, signal);
        if (!signal.aborted) reward.textContent = result.name;
      } catch (error) {
        if (signal.aborted) return;
        if (error instanceof ApiError && error.status === 404) reward.textContent = 'Награда не найдена';
        else reward.replaceChildren(errorBox('Не удалось загрузить награду.', retry));
      }
    }
    return;
  }
}
