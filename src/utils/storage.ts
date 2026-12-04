import { Task, TaskCategory, TaskPriority, TaskStatus } from '../types/task';
import { createInitialSampleTasks } from './taskLogic';

export const STORAGE_KEY = 'studyflow_student_tasks_v1';

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const VALID_PRIORITIES = new Set<string>(Object.values(TaskPriority));
const VALID_CATEGORIES = new Set<string>(Object.values(TaskCategory));
const VALID_STATUSES = new Set<string>(Object.values(TaskStatus));

function isValidTask(candidate: unknown): candidate is Task {
  if (!candidate || typeof candidate !== 'object') {
    return false;
  }
  const obj = candidate as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.description === 'string' &&
    typeof obj.dueDate === 'string' &&
    typeof obj.createdAt === 'string' &&
    typeof obj.updatedAt === 'string' &&
    typeof obj.priority === 'string' &&
    VALID_PRIORITIES.has(obj.priority) &&
    typeof obj.category === 'string' &&
    VALID_CATEGORIES.has(obj.category) &&
    typeof obj.status === 'string' &&
    VALID_STATUSES.has(obj.status)
  );
}

/**
 * Loads tasks from LocalStorage.
 * Seeds the 3 initial sample tasks ONLY when the application is opened for the first time
 * (i.e., when STORAGE_KEY has never been written).
 */
export function loadTasks(storage: StorageLike | null = getBrowserStorage()): Task[] {
  if (!storage) {
    return createInitialSampleTasks();
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = createInitialSampleTasks();
      storage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

/**
 * Persists tasks to LocalStorage. Returns true on success, false if storage fails.
 */
export function saveTasks(tasks: Task[], storage: StorageLike | null = getBrowserStorage()): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}

function getBrowserStorage(): StorageLike | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
