import type { PaginatedResponse } from '../../types/api';
import type { Quest } from '../../types/models';
import { withPage } from '../../services/catalog';
import { link } from '../components/navigation';
import { emptyState } from '../components/states';

export function catalogEntries({ data, page, total, limit }: PaginatedResponse<Quest>): DocumentFragment {
  const fragment = document.createDocumentFragment();
  if (!total) {
    fragment.append(emptyState());
    return fragment;
  }
  const list = document.createElement('ul');
  for (const quest of data) {
    const item = document.createElement('li');
    item.append(link(quest.title, withPage('/detail/' + quest.id, page)));
    list.append(item);
  }
  fragment.append(list);
  const pages = Math.ceil(total / limit);
  if (pages > 1) {
    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'Страницы каталога');
    const position = document.createElement('span');
    position.setAttribute('aria-current', 'page');
    position.textContent = `Страница ${page} из ${pages}`;
    if (page > 1) nav.append(link('Предыдущая', withPage('/', page - 1)));
    nav.append(position);
    if (page < pages) nav.append(link('Следующая', withPage('/', page + 1)));
    fragment.append(nav);
  }
  return fragment;
}
