
import { request } from '../shared/http-client.ts';
import type { Task, TaskInput } from './task.model.ts';

type CsvImportResult = {
  message: string;
  count: number;
};

async function getErrorMessage(response: Response): Promise<string> {
  const body = (await response.json().catch(() => ({}))) as {
    error?: string;
    issues?: { message: string }[];
  };

  return (
    body.issues?.[0]?.message ??
    body.error ??
    `Error ${response.status}`
  );
}

export const taskApi = {
  list: () => request<Task[]>('/tasks'),

  create: (input: TaskInput) =>
    request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  restore: (id: number, input: TaskInput) =>
    request<Task>(`/tasks/${id}/restore`, {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  update: (id: number, input: TaskInput) =>
    request<Task>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),

  remove: (id: number) =>
    request<void>(`/tasks/${id}`, {
      method: 'DELETE',
    }),

  importCsv: async (csv: string): Promise<CsvImportResult> => {
    const response = await fetch('/api/tasks/import', {
      method: 'POST',
      headers: {
        'Content-Type': 'text/csv',
      },
      body: csv,
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return (await response.json()) as CsvImportResult;
  },

  exportCsv: async (): Promise<Blob> => {
    const response = await fetch('/api/tasks/export');

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.blob();
  },
};
