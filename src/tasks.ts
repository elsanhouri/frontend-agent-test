export const statuses = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
] as const;

export type TaskStatus = (typeof statuses)[number]['value'];
export interface Task { id: string; title: string; status: TaskStatus }

const STORAGE_KEY = 'task-manager.tasks';
const statusValues: readonly string[] = statuses.map(({ value }) => value);

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.id === 'string' && typeof candidate.title === 'string' && candidate.title.trim().length > 0 && typeof candidate.status === 'string' && statusValues.includes(candidate.status);
}

export function loadTasks(): Task[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.every(isTask) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
