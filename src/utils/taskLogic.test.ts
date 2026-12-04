import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SortOrder,
  Task,
  TaskCategory,
  TaskPriority,
  TaskStatus,
} from '../types/task';
import {
  computeTaskStats,
  createInitialSampleTasks,
  filterAndSortTasks,
  getRelativeDueLabel,
  isTaskOverdue,
  validateTaskInput,
} from './taskLogic';
import { loadTasks, saveTasks, STORAGE_KEY } from './storage';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

test('first visit seeds exactly the 3 required sample tasks and persists them', () => {
  const storage = createMemoryStorage();
  const tasks = loadTasks(storage);

  assert.equal(tasks.length, 3);
  assert.deepEqual(
    tasks.map((t) => t.title),
    [
      'Complete Data Structures assignment',
      'Prepare for Artificial Intelligence exam',
      'Complete Web Development project',
    ]
  );

  // Deleting all tasks and reloading must NOT re-seed sample tasks
  saveTasks([], storage);
  assert.equal(storage.getItem(STORAGE_KEY), '[]');
  const reloaded = loadTasks(storage);
  assert.equal(reloaded.length, 0);
});

test('overdue detection ignores completed tasks and flags past-due pending tasks', () => {
  const today = '2026-12-03';
  assert.equal(
    isTaskOverdue({ dueDate: '2026-12-02', status: TaskStatus.Pending }, today),
    true
  );
  assert.equal(
    isTaskOverdue({ dueDate: '2026-12-03', status: TaskStatus.Pending }, today),
    false
  );
  assert.equal(
    isTaskOverdue({ dueDate: '2026-12-02', status: TaskStatus.Completed }, today),
    false
  );
  assert.equal(
    getRelativeDueLabel({ dueDate: '2026-12-01', status: TaskStatus.Pending }, today),
    '2 days overdue'
  );
  assert.equal(
    getRelativeDueLabel({ dueDate: '2026-12-03', status: TaskStatus.Pending }, today),
    'Due today'
  );
});

test('computeTaskStats computes totals, overdue, and completion rate accurately', () => {
  const tasks: Task[] = [
    {
      id: '1',
      title: 'Overdue pending',
      description: '',
      priority: TaskPriority.High,
      category: TaskCategory.Assignment,
      dueDate: '2026-12-01',
      status: TaskStatus.Pending,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: '2',
      title: 'Upcoming pending',
      description: '',
      priority: TaskPriority.Medium,
      category: TaskCategory.Exam,
      dueDate: '2026-12-10',
      status: TaskStatus.Pending,
      createdAt: '2026-12-02T10:00:00.000Z',
      updatedAt: '2026-12-02T10:00:00.000Z',
    },
    {
      id: '3',
      title: 'Finished task',
      description: '',
      priority: TaskPriority.Low,
      category: TaskCategory.College,
      dueDate: '2026-11-30',
      status: TaskStatus.Completed,
      createdAt: '2026-11-29T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
  ];

  const stats = computeTaskStats(tasks, '2026-12-03');
  assert.equal(stats.total, 3);
  assert.equal(stats.pending, 2);
  assert.equal(stats.completed, 1);
  assert.equal(stats.overdue, 1);
  assert.equal(stats.completionRate, 33);
  assert.equal(stats.byCategory[TaskCategory.Assignment].pending, 1);
  assert.equal(stats.byCategory[TaskCategory.College].completed, 1);
});

test('filterAndSortTasks filters by search, status, priority, category and sorts by due date', () => {
  const sample = createInitialSampleTasks(new Date(2026, 11, 3, 12, 0, 0));
  sample[2].status = TaskStatus.Completed;

  const pendingHigh = filterAndSortTasks(sample, {
    search: '',
    status: TaskStatus.Pending,
    priority: TaskPriority.High,
    category: 'all',
    sortOrder: SortOrder.DueDateAsc,
  });
  assert.equal(pendingHigh.length, 2);
  assert.equal(pendingHigh[0].id, 'sample-ds-assignment');
  assert.equal(pendingHigh[1].id, 'sample-ai-exam');

  const descSorted = filterAndSortTasks(sample, {
    search: '',
    status: 'all',
    priority: 'all',
    category: 'all',
    sortOrder: SortOrder.DueDateDesc,
  });
  assert.equal(descSorted[0].id, 'sample-webdev-project');
  assert.equal(descSorted[2].id, 'sample-ds-assignment');

  const searchResult = filterAndSortTasks(sample, {
    search: 'artificial',
    status: 'all',
    priority: 'all',
    category: 'all',
    sortOrder: SortOrder.DueDateAsc,
  });
  assert.equal(searchResult.length, 1);
  assert.equal(searchResult[0].id, 'sample-ai-exam');
});

test('validateTaskInput rejects blank titles and invalid dates', () => {
  const emptyErrors = validateTaskInput({
    title: '   ',
    description: 'Some notes',
    priority: TaskPriority.Medium,
    category: TaskCategory.College,
    dueDate: '',
    status: TaskStatus.Pending,
  });
  assert.ok(emptyErrors.title);
  assert.ok(emptyErrors.dueDate);

  const validErrors = validateTaskInput({
    title: 'Submit Physics Lab',
    description: 'Attach graphs and error analysis.',
    priority: TaskPriority.High,
    category: TaskCategory.Assignment,
    dueDate: '2026-12-10',
    status: TaskStatus.Pending,
  });
  assert.deepEqual(validErrors, {});
});
