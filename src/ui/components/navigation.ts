import { routeUrl } from '../../router/router';

export function link(text: string, path: string): HTMLAnchorElement {
  const anchor = document.createElement('a');
  anchor.textContent = text;
  anchor.href = routeUrl(path);
  anchor.dataset.route = '';
  return anchor;
}

export function pageTitle(title: string): HTMLHeadingElement {
  document.title = title + ' · QuestAPI';
  const heading = document.createElement('h1');
  heading.textContent = title;
  heading.tabIndex = -1;
  return heading;
}
