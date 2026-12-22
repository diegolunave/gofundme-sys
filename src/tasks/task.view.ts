// Pantalla de la funcionalidad "tareas": TypeScript + DOM, sin framework.
// src/app/web/main.ts la arranca con startTaskView().
import { taskApi } from './task.api.ts';
import type { Task } from './task.model.ts';
import { Stack } from '../shared/structures/stack.ts';

type HistoryAction = {
  undo: () => Promise<void>;
  redo: () => Promise<void>;
};

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`No existe el elemento #${id}`);
  return element as T;
}

export function startTaskView(): void {
  const form = byId<HTMLFormElement>('task-form');
  const titleInput = byId<HTMLInputElement>('task-title');
  const formError = byId<HTMLParagraphElement>('form-error');
  const list = byId<HTMLUListElement>('task-list');
  const count = byId<HTMLSpanElement>('task-count');
  const emptyState = byId<HTMLParagraphElement>('empty-state');

  const undoStack = new Stack<HistoryAction>();
  const redoStack = new Stack<HistoryAction>();

  const undoButton = byId<HTMLButtonElement>('undo-button');
  const redoButton = byId<HTMLButtonElement>('redo-button');

  function updateHistoryButtons(): void {
    undoButton.disabled = undoStack.isEmpty();
    redoButton.disabled = redoStack.isEmpty();
  }

  async function undo(): Promise<void> {
    const action = undoStack.pop();

    if (!action) return;

    try {
      await action.undo();
      redoStack.push(action);
      updateHistoryButtons();
    } catch {
      undoStack.push(action);
      formError.textContent = 'No se pudo deshacer la acción.';
    }
  }

  async function redo(): Promise<void> {
    const action = redoStack.pop();

    if (!action) return;

    try {
      await action.redo();
      undoStack.push(action);
      updateHistoryButtons();
    } catch {
      redoStack.push(action);
      formError.textContent = 'No se pudo rehacer la acción.';
    }
  }

  function registerAction(action: HistoryAction): void {
    undoStack.push(action);
    redoStack.clear();
    updateHistoryButtons();
  }

  undoButton.addEventListener('click', () => void undo());
  redoButton.addEventListener('click', () => void redo());

  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      void undo();
    }

    if (event.ctrlKey && event.key.toLowerCase() === 'y') {
      event.preventDefault();
      void redo();
    }
  });

  let tasks: Task[] = [];

  function render(): void {
    list.replaceChildren(
      ...tasks.map((task) => {
        const item = document.createElement('li');
        item.className = task.done ? 'task done' : 'task';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.done;
        checkbox.id = `task-${task.id}`;
        checkbox.addEventListener('change', () => void toggle(task));

        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = task.title; // textContent, nunca innerHTML: evita XSS (H11.3)

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'link';
        remove.textContent = 'Eliminar';
        remove.setAttribute('aria-label', `Eliminar ${task.title}`);
        remove.addEventListener('click', () => void removeTask(task));

        item.append(checkbox, label, remove);
        return item;
      }),
    );
    count.textContent = `(${tasks.length})`;
    emptyState.hidden = tasks.length > 0;
  }

  async function load(): Promise<void> {
    tasks = await taskApi.list();
    render();
  }

  async function toggle(task: Task): Promise<void> {
    const previousState = { ...task };
    const newState = { ...task, done: !task.done };

    const updated = await taskApi.update(task.id, {
      title: newState.title,
      done: newState.done,
    });

    tasks = tasks.map((t) => (t.id === updated.id ? updated : t));

    registerAction({
      undo: async () => {
        const restored = await taskApi.update(task.id, {
          title: previousState.title,
          done: previousState.done,
        });

        tasks = tasks.map((t) => (t.id === restored.id ? restored : t));
        render();
      },

      redo: async () => {
        const repeated = await taskApi.update(task.id, {
          title: newState.title,
          done: newState.done,
        });

        tasks = tasks.map((t) => (t.id === repeated.id ? repeated : t));
        render();
      },
    });

    render();
  }

  async function removeTask(task: Task): Promise<void> {
    const deletedTask = { ...task };

    await taskApi.remove(deletedTask.id);

    tasks = tasks.filter((t) => t.id !== deletedTask.id);

    let currentTask = deletedTask;

    registerAction({
      undo: async () => {
        const restored = await taskApi.restore(currentTask.id, {
          title: currentTask.title,
          done: currentTask.done,
        });

        currentTask = restored;
        tasks = [restored, ...tasks];
        render();
      },

      redo: async () => {
        await taskApi.remove(currentTask.id);

        tasks = tasks.filter((t) => t.id !== currentTask.id);
        render();
      },
    });

    render();
  }

  form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.textContent = '';

  try {
    const created = await taskApi.create({
      title: titleInput.value,
      done: false,
    });

    tasks = [created, ...tasks];
    titleInput.value = '';

    let currentTask = created;

    registerAction({
      undo: async () => {
        await taskApi.remove(currentTask.id);
        tasks = tasks.filter((task) => task.id !== currentTask.id);
        render();
      },

      redo: async () => {
        const recreated = await taskApi.restore(currentTask.id, {
          title: currentTask.title,
          done: currentTask.done,
        });

        currentTask = recreated;
        tasks = [recreated, ...tasks];
        render();
      },
    });

    render();
  } catch (error) {
    formError.textContent =
      error instanceof Error ? error.message : 'No se pudo guardar';
  }
});

  load().catch(() => {
    formError.textContent = 'No se pudo conectar con la API. ¿Está corriendo `npm run dev`?';
  });
}
