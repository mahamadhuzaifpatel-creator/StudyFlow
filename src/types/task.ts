export enum TaskPriority {
  High = 'High',
  Medium = 'Medium',
  Low = 'Low',
}

export enum TaskCategory {
  College = 'College',
  Assignment = 'Assignment',
  Personal = 'Personal',
  Exam = 'Exam',
}

export enum TaskStatus {
  Pending = 'pending',
  Completed = 'completed',
}

export enum NavigationSection {
  Dashboard = 'dashboard',
  All = 'all',
  Pending = 'pending',
  Completed = 'completed',
}

export enum SortOrder {
  DueDateAsc = 'dueDateAsc',
  DueDateDesc = 'dueDateDesc',
  Newest = 'newest',
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate: string; // YYYY-MM-DD
  status: TaskStatus;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface TaskFormData {
  title: string;
  description: string;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate: string;
  status: TaskStatus;
}

export interface TaskValidationErrors {
  title?: string;
  dueDate?: string;
  description?: string;
}

export interface TaskFilters {
  search: string;
  status: 'all' | TaskStatus;
  priority: 'all' | TaskPriority;
  category: 'all' | TaskCategory;
  sortOrder: SortOrder;
}

export interface TaskStats {
  total: number;
  pending: number;
  completed: number;
  overdue: number;
  completionRate: number;
  byCategory: Record<TaskCategory, { total: number; pending: number; completed: number }>;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error';
  message: string;
}
