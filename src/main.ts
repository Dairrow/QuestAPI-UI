async function checkConnection(status: HTMLElement): Promise<void> {
  try {
    const response = await fetch('/api/quests', { cache: 'no-store' });
    if (response.status === 401) {
      status.textContent = 'QuestAPI доступен. Для просмотра каталога требуется вход.';
      return;
    }

    status.textContent = `Проверка подключения: ожидался HTTP 401, получен HTTP ${response.status}.`;
  } catch {
    status.textContent = 'Не удалось связаться с сервером.';
  }
}

const status = document.getElementById('connection');
if (status) {
  void checkConnection(status);
}
