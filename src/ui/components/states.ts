export function loading(text = 'Загрузка…'): HTMLElement {
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.textContent = text;
  return status;
}

export function errorBox(message: string, retry: () => void): HTMLElement {
  const box = document.createElement('section');
  const alert = document.createElement('p');
  alert.setAttribute('role', 'alert');
  alert.textContent = message;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Повторить';
  button.addEventListener('click', retry);
  box.append(alert, button);
  return box;
}

export function emptyState(message = 'Нет данных'): HTMLElement {
  const paragraph = document.createElement('p');
  paragraph.textContent = message;
  return paragraph;
}
