export type Route =
  | { name: 'login' | 'catalog' | 'create' | 'notFound' }
  | { name: 'detail' | 'edit'; id: number };

function match(path: string): Route {
  const pathname = path.split('?')[0];
  if (pathname === '/') return { name: 'catalog' };
  if (pathname === '/login') return { name: 'login' };
  if (pathname === '/create') return { name: 'create' };
  const parts = /^\/(detail|edit)\/([1-9]\d*)$/.exec(pathname ?? '');
  if (parts && Number(parts[2]) <= 2147483647) {
    return { name: parts[1] === 'edit' ? 'edit' : 'detail', id: Number(parts[2]) };
  }
  return { name: 'notFound' };
}

export function routeUrl(path: string): string {
  return location.hash.startsWith('#/') ? '/#' + path : path;
}

export interface RouteContext {
  route: Route;
  path: string;
  signal: AbortSignal;
}

export function createRouter(render: (context: RouteContext) => void) {
  let active: AbortController | undefined;
  let renderedUrl = '';

  function refresh(): void {
    active?.abort();
    active = new AbortController();
    const hashPath = location.hash.startsWith('#/') ? location.hash.slice(1) : '';
    const path = hashPath || location.pathname + location.search;
    if (hashPath && (location.pathname !== '/' || location.search)) {
      history.replaceState(history.state, '', '/#' + hashPath);
    }
    renderedUrl = location.href;
    render({ route: match(path), path, signal: active.signal });
  }

  function navigate(url: string, replace = false, state: unknown = null): void {
    if (replace) history.replaceState(state, '', url);
    else history.pushState(state, '', url);
    refresh();
  }

  function onLocationChange(): void {
    if (renderedUrl !== location.href) refresh();
  }
  window.addEventListener('hashchange', onLocationChange);
  window.addEventListener('popstate', onLocationChange);
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[data-route]');
    if (!link || link.origin !== location.origin || link.target || link.hasAttribute('download')) return;
    event.preventDefault();
    if (link.href !== location.href) navigate(link.href);
  });
  return { navigate, refresh };
}
