import {
  SortOrder,
  Task,
  TaskCategory,
  TaskFilters,
  TaskFormData,
  TaskPriority,
  TaskStats,
  TaskStatus,
  TaskValidationErrors,
} from '../types/task';

/**
 * Formats a Date object as a local YYYY-MM-DD string.
 */
export function toLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a local YYYY-MM-DD date string shifted by offsetDays from referenceDate.
 */
export function getOffsetDateString(offsetDays: number, referenceDate: Date = new Date()): string {
  const shifted = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() + offsetDays
  );
  return toLocalDateString(shifted);
}

/**
 * Determines whether a task is overdue relative to today (local YYYY-MM-DD).
 * Completed tasks are never considered overdue.
 */
export function isTaskOverdue(task: Pick<Task, 'dueDate' | 'status'>, todayStr: string = toLocalDateString()): boolean {
  if (task.status === TaskStatus.Completed) {
    return false;
  }
  if (!task.dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)) {
    return false;
  }
  return task.dueDate < todayStr;
}

/**
 * Formats a YYYY-MM-DD date string into a readable label like "Dec 4, 2026".
 */
export function formatDueDate(dueDate: string): string {
  if (!dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    return 'No due date';
  }
  const [year, month, day] = dueDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Computes a concise relative due date phrase such as "Due today", "2 days overdue", or "In 3 days".
 */
export function getRelativeDueLabel(
  task: Pick<Task, 'dueDate' | 'status'>,
  todayStr: string = toLocalDateString()
): string {
  if (!task.dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)) {
    return 'No due date';
  }
  if (task.status === TaskStatus.Completed) {
    return `Completed · Due ${formatDueDate(task.dueDate)}`;
  }

  const [ty, tm, td] = todayStr.split('-').map(Number);
  const [dy, dm, dd] = task.dueDate.split('-').map(Number);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  const dueUtc = Date.UTC(dy, dm - 1, dd);
  const diffDays = Math.round((dueUtc - todayUtc) / 86_400_000);

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return overdueDays === 1 ? '1 day overdue' : `${overdueDays} days overdue`;
  }
  if (diffDays === 0) {
    return 'Due today';
  }
  if (diffDays === 1) {
    return 'Due tomorrow';
  }
  return `In ${diffDays} days`;
}

/**
 * Validates create/edit task form fields.
 */
export function validateTaskInput(input: TaskFormData): TaskValidationErrors {
  const errors: TaskValidationErrors = {};
  const trimmedTitle = input.title.trim();

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length < 3) {
    errors.title = 'Task title must be at least 3 characters.';
  } else if (trimmedTitle.length > 140) {
    errors.title = 'Task title must be 140 characters or fewer.';
  }

  if (!input.dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)) {
    errors.dueDate = 'Please choose a valid due date.';
  }

  if (input.description.trim().length > 600) {
    errors.description = 'Description must be 600 characters or fewer.';
  }

  return errors;
}

/**
 * Computes dashboard metrics and category breakdowns.
 */
export function computeTaskStats(tasks: Task[], todayStr: string = toLocalDateString()): TaskStats {
  const total = tasks.length;
  let pending = 0;
  let completed = 0;
  let overdue = 0;

  const byCategory: TaskStats['byCategory'] = {
    [TaskCategory.College]: { total: 0, pending: 0, completed: 0 },
    [TaskCategory.Assignment]: { total: 0, pending: 0, completed: 0 },
    [TaskCategory.Personal]: { total: 0, pending: 0, completed: 0 },
    [TaskCategory.Exam]: { total: 0, pending: 0, completed: 0 },
  };

  for (const task of tasks) {
    const bucket = byCategory[task.category];
    if (bucket) {
      bucket.total += 1;
    }

    if (task.status === TaskStatus.Completed) {
      completed += 1;
      if (bucket) {
        bucket.completed += 1;
      }
    } else {
      pending += 1;
      if (bucket) {
        bucket.pending += 1;
      }
      if (isTaskOverdue(task, todayStr)) {
        overdue += 1;
      }
    }
  }

  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    pending,
    completed,
    overdue,
    completionRate,
    byCategory,
  };
}

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  [TaskPriority.High]: 3,
  [TaskPriority.Medium]: 2,
  [TaskPriority.Low]: 1,
};

/**
 * Applies search, status, priority, category filters, and sorting to tasks.
 */
export function filterAndSortTasks(tasks: Task[], filters: TaskFilters): Task[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (filters.status !== 'all' && task.status !== filters.status) {
      return false;
    }
    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }
    if (filters.category !== 'all' && task.category !== filters.category) {
      return false;
    }
    if (query) {
      const haystack = `${task.title} ${task.description} ${task.category} ${task.priority}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortOrder === SortOrder.DueDateAsc) {
      const dateDiff = a.dueDate.localeCompare(b.dueDate);
      if (dateDiff !== 0) return dateDiff;
      return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    }
    if (filters.sortOrder === SortOrder.DueDateDesc) {
      const dateDiff = b.dueDate.localeCompare(a.dueDate);
      if (dateDiff !== 0) return dateDiff;
      return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    }
    // SortOrder.Newest
    return b.createdAt.localeCompare(a.createdAt);
  });
}

/**
 * Returns the 3 initial sample tasks seeded only on the first visit.
 */
export function createInitialSampleTasks(referenceDate: Date = new Date()): Task[] {
  const nowIso = referenceDate.toISOString();
  const oneHourEarlier = new Date(referenceDate.getTime() - 3_600_000).toISOString();
  const twoHoursEarlier = new Date(referenceDate.getTime() - 7_200_000).toISOString();

  return [
    {
      id: 'sample-ds-assignment',
      title: 'Complete Data Structures assignment',
      description:
        'Implement binary search tree insert, delete, and traversal methods, then upload the complexity analysis PDF.',
      priority: TaskPriority.High,
      category: TaskCategory.Assignment,
      dueDate: getOffsetDateString(-1, referenceDate),
      status: TaskStatus.Pending,
      createdAt: twoHoursEarlier,
      updatedAt: twoHoursEarlier,
    },
    {
      id: 'sample-ai-exam',
      title: 'Prepare for Artificial Intelligence exam',
      description:
        'Review A* search heuristics, alpha-beta pruning, constraint satisfaction problems, and past midterm papers.',
      priority: TaskPriority.High,
      category: TaskCategory.Exam,
      dueDate: getOffsetDateString(3, referenceDate),
      status: TaskStatus.Pending,
      createdAt: oneHourEarlier,
      updatedAt: oneHourEarlier,
    },
    {
      id: 'sample-webdev-project',
      title: 'Complete Web Development project',
      description:
        'Finish responsive dashboard layout, verify all CRUD flows and LocalStorage persistence, and push final code to GitHub.',
      priority: TaskPriority.Medium,
      category: TaskCategory.College,
      dueDate: getOffsetDateString(5, referenceDate),
      status: TaskStatus.Pending,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}
