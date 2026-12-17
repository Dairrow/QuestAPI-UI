import { createQuest, getQuest, updateQuest } from '../../api/quests';
import { listRewards } from '../../api/rewards';
import { withPage } from '../../services/catalog';
import { ApiError } from '../../types/api';
import { difficultyNames, type QuestInput } from '../../types/models';
import { link, pageTitle } from '../components/navigation';
import { loading } from '../components/states';

export async function showQuestForm(
  content: HTMLElement, id: number | undefined, page: number, signal: AbortSignal,
  onSaved: (id: number) => void,
): Promise<void> {
  const heading = pageTitle(id === undefined ? 'Создание квеста' : 'Редактирование квеста');
  content.append(heading, loading('Загружаем данные формы…'));
  const [quest, rewards] = await Promise.all([
    id === undefined ? undefined : getQuest(id, signal), listRewards(signal),
  ]);
  if (signal.aborted) return;

  const form = document.createElement('form');
  form.noValidate = true;
  form.innerHTML = `
    <label for="title">Название</label>
    <input id="title" required minlength="3" maxlength="100" aria-describedby="title-error">
    <small class="field-error" id="title-error"></small>
    <label for="description">Описание</label>
    <textarea id="description" rows="5" required maxlength="500" aria-describedby="description-error"></textarea>
    <small class="field-error" id="description-error"></small>
    <label for="difficulty">Сложность</label>
    <select id="difficulty" required aria-describedby="difficulty-error"><option value="">Выберите сложность</option></select>
    <small class="field-error" id="difficulty-error"></small>
    <label for="rewardId">Награда</label>
    <select id="rewardId" aria-describedby="rewardId-error"><option value="">Без награды</option></select>
    <small class="field-error" id="rewardId-error"></small>
    <p role="alert"></p>
    <button type="submit">Сохранить</button>`;
  const title = form.querySelector('input')!;
  const description = form.querySelector('textarea')!;
  const difficulty = form.querySelector<HTMLSelectElement>('#difficulty')!;
  const reward = form.querySelector<HTMLSelectElement>('#rewardId')!;
  const fields = [title, description, difficulty, reward];
  const submit = form.querySelector('button')!;
  const alert = form.querySelector<HTMLElement>('[role=alert]')!;
  difficultyNames.forEach((name, index) => difficulty.add(new Option(name, String(index + 1))));
  for (const option of rewards) reward.add(new Option(option.name, String(option.id)));
  if (quest) {
    title.value = quest.title;
    description.value = quest.description;
    difficulty.value = String(quest.difficulty);
    if (quest.rewardId !== null) {
      if (!rewards.some(option => option.id === quest.rewardId)) {
        reward.add(new Option(`Недоступная награда №${quest.rewardId}`, String(quest.rewardId)));
      }
      reward.value = String(quest.rewardId);
    }
  }
  form.append(link('Отмена', withPage(quest ? '/detail/' + quest.id : '/', page)));
  content.replaceChildren(heading, form);

  function showErrors(errors: Record<string, string[]>): void {
    for (const field of fields) {
      const message = errors[field.id]?.join(' ') ?? '';
      form.querySelector<HTMLElement>('#' + field.id + '-error')!.textContent = message;
      field.setAttribute('aria-invalid', String(Boolean(message)));
    }
    form.querySelector<HTMLElement>('[aria-invalid=true]')?.focus();
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const input: QuestInput = {
      title: title.value.trim(),
      description: description.value.trim(),
      difficulty: Number(difficulty.value),
      rewardId: reward.value === '' ? null : Number(reward.value),
    };
    const errors: Record<string, string[]> = {};
    if (input.title.length < 3 || input.title.length > 100) errors.title = ['Введите от 3 до 100 символов.'];
    if (!input.description || input.description.length > 500) errors.description = ['Введите описание до 500 символов.'];
    if (!difficultyNames[input.difficulty - 1]) errors.difficulty = ['Выберите сложность.'];
    if (input.rewardId !== null && !rewards.some(option => option.id === input.rewardId)) {
      errors.rewardId = ['Выберите доступную награду или «Без награды».'];
    }
    alert.textContent = '';
    showErrors(errors);
    if (Object.keys(errors).length) return;

    submit.disabled = true;
    submit.textContent = 'Сохраняем…';
    try {
      const saved = id === undefined ? await createQuest(input, signal) : await updateQuest(id, input, signal);
      if (!signal.aborted) onSaved(saved.id);
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof ApiError && error.status === 400) {
        alert.textContent = error.message;
        const fieldErrors: Record<string, string[]> = {};
        for (const [key, messages] of Object.entries(error.errors)) {
          const field = fields.find(f => f.id.toLowerCase() === key.split('.').pop()?.toLowerCase());
          if (field) fieldErrors[field.id] = messages;
          else alert.append(' ' + messages.join(' '));
        }
        showErrors(fieldErrors);
      } else if (!(error instanceof ApiError) || error.status === 0 || error.status >= 500) {
        alert.textContent = 'Не удалось подтвердить сохранение. Проверьте каталог перед повторной отправкой.';
      } else {
        alert.textContent = error.message;
      }
    } finally {
      submit.disabled = false;
      submit.textContent = 'Сохранить';
    }
  });
}
