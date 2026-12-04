import { useCallback, useMemo, useState } from 'react';
import {
  NavigationSection,
  SortOrder,
  Task,
  TaskFilters,
  TaskFormData,
  TaskStatus,
  ToastMessage,
} from './types/task';
import { computeTaskStats, toLocalDateString } from './utils/taskLogic';
import { loadTasks, saveTasks } from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { TaskListView } from './components/TaskListView';
import { TaskModal } from './components/TaskModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ToastContainer } from './components/ToastContainer';

const DEFAULT_FILTERS: TaskFilters = {
  search: '',
  status: 'all',
  priority: 'all',
  category: 'all',
  sortOrder: SortOrder.DueDateAsc,
};

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [activeSection, setActiveSection] = useState<NavigationSection>(
    NavigationSection.Dashboard
  );
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Task create/edit modal state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Delete / Clear confirmation state
  const [taskPendingDelete, setTaskPendingDelete] = useState<Task | null>(null);
  const [isClearCompletedDialogOpen, setIsClearCompletedDialogOpen] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const todayStr = toLocalDateString();

  const stats = useMemo(() => computeTaskStats(tasks, todayStr), [tasks, todayStr]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (type: ToastMessage['type'], message: string) => {
      const id = generateId();
      setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const commitTasks = useCallback(
    (nextTasks: Task[], successMessage: string) => {
      const saved = saveTasks(nextTasks);
      setTasks(nextTasks);
      if (!saved) {
        pushToast(
          'error',
          'Task updated in view, but browser storage could not be saved.'
        );
      } else {
        pushToast('success', successMessage);
      }
    },
    [pushToast]
  );

  const handleOpenCreateModal = useCallback(() => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  }, []);

  const handleCloseTaskModal = useCallback(() => {
    setIsTaskModalOpen(false);
    setEditingTask(null);
  }, []);

  const handleSaveTask = useCallback(
    (data: TaskFormData, existingTaskId?: string) => {
      const nowIso = new Date().toISOString();

      if (existingTaskId) {
        const nextTasks = tasks.map((task) =>
          task.id === existingTaskId
            ? {
                ...task,
                title: data.title,
                description: data.description,
                priority: data.priority,
                category: data.category,
                dueDate: data.dueDate,
                status: data.status,
                updatedAt: nowIso,
              }
            : task
        );
        commitTasks(nextTasks, `Updated "${data.title}".`);
      } else {
        const newTask: Task = {
          id: generateId(),
          title: data.title,
          description: data.description,
          priority: data.priority,
          category: data.category,
          dueDate: data.dueDate,
          status: TaskStatus.Pending,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        commitTasks([newTask, ...tasks], `Added "${newTask.title}".`);
      }

      setIsTaskModalOpen(false);
      setEditingTask(null);
    },
    [tasks, commitTasks]
  );

  const handleToggleStatus = useCallback(
    (taskId: string) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target) return;

      const nextStatus =
        target.status === TaskStatus.Completed
          ? TaskStatus.Pending
          : TaskStatus.Completed;
      const nowIso = new Date().toISOString();

      const nextTasks = tasks.map((task) =>
        task.id === taskId
          ? { ...task, status: nextStatus, updatedAt: nowIso }
          : task
      );

      commitTasks(
        nextTasks,
        nextStatus === TaskStatus.Completed
          ? `Marked "${target.title}" as completed.`
          : `Moved "${target.title}" back to pending.`
      );
    },
    [tasks, commitTasks]
  );

  const handleConfirmDelete = useCallback(() => {
    if (!taskPendingDelete) return;
    const deletedTitle = taskPendingDelete.title;
    const nextTasks = tasks.filter((task) => task.id !== taskPendingDelete.id);
    setTaskPendingDelete(null);
    commitTasks(nextTasks, `Deleted "${deletedTitle}".`);
  }, [taskPendingDelete, tasks, commitTasks]);

  const handleConfirmClearCompleted = useCallback(() => {
    const completedCount = tasks.filter(
      (task) => task.status === TaskStatus.Completed
    ).length;
    setIsClearCompletedDialogOpen(false);
    if (completedCount === 0) return;

    const nextTasks = tasks.filter(
      (task) => task.status !== TaskStatus.Completed
    );
    commitTasks(
      nextTasks,
      `Cleared ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}.`
    );
  }, [tasks, commitTasks]);

  const handleSelectSection = useCallback((section: NavigationSection) => {
    setActiveSection(section);
    if (section !== NavigationSection.All) {
      setFilters((prev) => ({ ...prev, status: 'all' }));
    }
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        stats={stats}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onRequestClearCompleted={() => setIsClearCompletedDialogOpen(true)}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <TopBar
          activeSection={activeSection}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenCreateModal={handleOpenCreateModal}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-6xl w-full mx-auto">
          {activeSection === NavigationSection.Dashboard ? (
            <DashboardView
              tasks={tasks}
              stats={stats}
              todayStr={todayStr}
              onNavigate={handleSelectSection}
              onOpenCreateModal={handleOpenCreateModal}
              onToggleStatus={handleToggleStatus}
              onEditTask={handleOpenEditModal}
              onDeleteTask={setTaskPendingDelete}
            />
          ) : (
            <TaskListView
              section={activeSection}
              tasks={tasks}
              completedCount={stats.completed}
              todayStr={todayStr}
              filters={filters}
              onFiltersChange={setFilters}
              onResetFilters={handleResetFilters}
              onOpenCreateModal={handleOpenCreateModal}
              onToggleStatus={handleToggleStatus}
              onEditTask={handleOpenEditModal}
              onDeleteTask={setTaskPendingDelete}
              onRequestClearCompleted={() => setIsClearCompletedDialogOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Create / Edit Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        editingTask={editingTask}
        onClose={handleCloseTaskModal}
        onSubmit={handleSaveTask}
      />

      {/* Delete Single Task Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(taskPendingDelete)}
        title="Delete task?"
        description={
          taskPendingDelete
            ? `Are you sure you want to permanently delete "${taskPendingDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        onCancel={() => setTaskPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Clear Completed Tasks Confirmation */}
      <ConfirmDialog
        isOpen={isClearCompletedDialogOpen}
        title="Clear all completed tasks?"
        description={`This will permanently remove ${stats.completed} completed ${
          stats.completed === 1 ? 'task' : 'tasks'
        } from your list.`}
        confirmLabel="Clear Completed"
        onCancel={() => setIsClearCompletedDialogOpen(false)}
        onConfirm={handleConfirmClearCompleted}
      />

      {/* Success / Error Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
