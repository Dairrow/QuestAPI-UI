import { login } from '../../api/auth';
import { ApiError } from '../../types/api';

export function showLogin(root: HTMLElement, onSuccess: () => void, notice: string, signal: AbortSignal): void {
  root.innerHTML = `
    <h1>Вход в каталог квестов</h1>
    <p role="status"></p>
    <form>
      <label for="email">Электронная почта</label>
      <input id="email" name="email" type="email" autocomplete="username" required>
      <label for="password">Пароль</label>
      <input id="password" name="password" type="password" autocomplete="current-password" required>
      <p role="alert"></p>
      <button type="submit">Войти</button>
    </form>`;
  root.querySelector('[role=status]')!.textContent = notice;
  const form = root.querySelector('form')!;
  const email = form.querySelector<HTMLInputElement>('#email')!;
  const password = form.querySelector<HTMLInputElement>('#password')!;
  const message = form.querySelector('[role=alert]')!;
  const submit = form.querySelector('button')!;
  email.focus();

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    submit.textContent = 'Входим…';
    message.textContent = '';
    try {
      await login({ email: email.value.trim(), password: password.value }, signal);
      if (signal.aborted) return;
      password.value = '';
      onSuccess();
    } catch (error) {
      message.textContent = error instanceof ApiError && error.message === 'Invalid credentials'
        ? 'Неверная почта или пароль.'
        : error instanceof ApiError ? error.message : 'Не удалось обработать ответ при входе.';
    } finally {
      submit.disabled = false;
      submit.textContent = 'Войти';
    }
  });
}
