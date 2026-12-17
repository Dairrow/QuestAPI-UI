import { getQuest } from '../../api/quests';
import { getReward } from '../../api/rewards';
import { ApiError } from '../../types/api';
import { pageFromPath, withPage } from '../../services/catalog';
import type { RouteContext } from '../../router/router';
import { link, pageTitle } from '../components/navigation';
import { errorBox, loading } from '../components/states';

import { difficultyNames } from '../../types/models';
const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long' });

function field(list: HTMLElement, label: string, value: string): HTMLElement {
  const term = document.createElement('dt');
  term.textContent = label;
  const description = document.createElement('dd');
  description.textContent = value;
  list.append(term, description);
  return description;
}

export async function showQuests(content: HTMLElement, { route, path, signal }: RouteContext, retry: () => void): Promise<void> {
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
      link('Редактировать', withPage('/edit/' + quest.id, page)));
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
