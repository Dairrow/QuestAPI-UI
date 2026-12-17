import { getQuest, listQuests } from '../../api/quests';
import type { RouteContext } from '../../router/router';
import { link, pageTitle } from '../components/navigation';
import { emptyState, loading } from '../components/states';

export async function showQuests(content: HTMLElement, { route, signal }: RouteContext): Promise<void> {
  if (route.name === 'catalog') {
    content.append(pageTitle('Каталог квестов'), loading('Загружаем квесты…'));
    const quests = await listQuests(signal);
    if (signal.aborted) return;
    const list = document.createElement('ul');
    for (const quest of quests) {
      const item = document.createElement('li');
      item.append(link(quest.title, '/detail/' + quest.id));
      list.append(item);
    }
    content.lastElementChild?.replaceWith(quests.length ? list : emptyState());
    return;
  }
  if (route.name === 'detail') {
    content.append(pageTitle('Карточка квеста'), loading('Загружаем квест…'));
    const quest = await getQuest(route.id, signal);
    if (signal.aborted) return;
    const description = document.createElement('p');
    description.textContent = quest.description;
    content.replaceChildren(pageTitle(quest.title), description, link('Редактировать', '/edit/' + quest.id));
    return;
  }
  const editing = route.name === 'edit';
  content.append(pageTitle(editing ? 'Редактирование квеста' : 'Создание квеста'));
  const note = document.createElement('p');
  note.textContent = 'Форма будет доступна на этапе создания и редактирования квестов.';
  content.append(note);
  if (route.name === 'edit') content.append(link('Вернуться к карточке', '/detail/' + route.id));
}
