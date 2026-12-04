import {
  ArrowUpDown,
  CheckCircle2,
  ClipboardList,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  NavigationSection,
  SortOrder,
  Task,
  TaskCategory,
  TaskFilters,
  TaskPriority,
  TaskStatus,
} from '../types/task';
import { filterAndSortTasks } from '../utils/taskLogic';
import { TaskRow } from './TaskRow';

interface TaskListViewProps {
  section: NavigationSection.All | NavigationSection.Pending | NavigationSection.Completed;
  tasks: Task[];
  completedCount: number;
  todayStr: string;
  filters: TaskFilters;
  onFiltersChange: (next: TaskFilters) => void;
  onResetFilters: () => void;
  onOpenCreateModal: () => void;
  onToggleStatus: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onRequestClearCompleted: () => void;
}

export function TaskListView({
  section,
  tasks,
  completedCount,
  todayStr,
  filters,
  onFiltersChange,
  onResetFilters,
  onOpenCreateModal,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
  onRequestClearCompleted,
}: TaskListViewProps) {
  const effectiveStatus: 'all' | TaskStatus =
    section === NavigationSection.Pending
      ? TaskStatus.Pending
      : section === NavigationSection.Completed
      ? TaskStatus.Completed
      : filters.status;

  const effectiveFilters: TaskFilters = {
    ...filters,
    status: effectiveStatus,
  };

  const visibleTasks = filterAndSortTasks(tasks, effectiveFilters);

  const sectionTotalCount =
    section === NavigationSection.Pending
      ? tasks.filter((t) => t.status === TaskStatus.Pending).length
      : section === NavigationSection.Completed
      ? tasks.filter((t) => t.status === TaskStatus.Completed).length
      : tasks.length;

  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    filters.priority !== 'all' ||
    filters.category !== 'all' ||
    (section === NavigationSection.All && filters.status !== 'all');

  const showClearCompleted =
    completedCount > 0 && section !== NavigationSection.Pending;

  return (
    <div className="space-y-5">
      {/* Search, Filter & Sort Toolbar */}
      <section
        aria-label="Search and filter controls"
        className="bg-white border border-slate-200 rounded-xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3"
      >
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.search}
              onChange={(e) =>
                onFiltersChange({ ...filters, search: e.target.value })
              }
              placeholder="Search tasks by title, description, or category..."
              aria-label="Search tasks"
              className="w-full h-10 rounded-lg border border-slate-200 bg-slate-50/70 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-colors"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onFiltersChange({ ...filters, search: '' })}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Status Segmented Filter (All Tasks view only) */}
          {section === NavigationSection.All && (
            <div
              role="group"
              aria-label="Task completion filter"
              className="inline-flex items-center rounded-lg bg-slate-100 p-1 self-start lg:self-auto shrink-0"
            >
              {(
                [
                  { value: 'all', label: 'All' },
                  { value: TaskStatus.Pending, label: 'Pending' },
                  { value: TaskStatus.Completed, label: 'Completed' },
                ] as const
              ).map((option) => {
                const active = filters.status === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onFiltersChange({ ...filters, status: option.value })
                    }
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      active
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Secondary Select Filters & Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
              <span>Priority</span>
              <select
                aria-label="Filter by priority"
                value={filters.priority}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    priority: e.target.value as 'all' | TaskPriority,
                  })
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="all">All Priorities</option>
                <option value={TaskPriority.High}>High</option>
                <option value={TaskPriority.Medium}>Medium</option>
                <option value={TaskPriority.Low}>Low</option>
              </select>
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
              <span>Category</span>
              <select
                aria-label="Filter by category"
                value={filters.category}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    category: e.target.value as 'all' | TaskCategory,
                  })
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="all">All Categories</option>
                <option value={TaskCategory.College}>College</option>
                <option value={TaskCategory.Assignment}>Assignment</option>
                <option value={TaskCategory.Exam}>Exam</option>
                <option value={TaskCategory.Personal}>Personal</option>
              </select>
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
              <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Sort</span>
              <select
                aria-label="Sort order"
                value={filters.sortOrder}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    sortOrder: e.target.value as SortOrder,
                  })
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value={SortOrder.DueDateAsc}>Due Date (Earliest First)</option>
                <option value={SortOrder.DueDateDesc}>Due Date (Latest First)</option>
                <option value={SortOrder.Newest}>Recently Added</option>
              </select>
            </label>
          </div>

          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            )}

            {showClearCompleted && (
              <button
                type="button"
                onClick={onRequestClearCompleted}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/70 px-3 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear Completed Tasks ({completedCount})</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Results Header & Task List */}
      <section
        aria-label="Task list"
        className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-100 bg-slate-50/50">
          <p className="text-xs font-medium text-slate-600 tabular-nums">
            Showing <span className="font-semibold text-slate-900">{visibleTasks.length}</span> of{' '}
            <span className="font-semibold text-slate-900">{sectionTotalCount}</span>{' '}
            {sectionTotalCount === 1 ? 'task' : 'tasks'}
          </p>
        </div>

        {visibleTasks.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 mb-3">
              {section === NavigationSection.Completed && !hasActiveFilters ? (
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              ) : (
                <ClipboardList className="h-6 w-6" aria-hidden="true" />
              )}
            </div>

            {hasActiveFilters ? (
              <>
                <h3 className="text-base font-semibold text-slate-900">
                  No matching tasks found
                </h3>
                <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
                  Try adjusting your search query or clearing your active filters to see more tasks.
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              </>
            ) : section === NavigationSection.Completed ? (
              <>
                <h3 className="text-base font-semibold text-slate-900">
                  No completed tasks yet
                </h3>
                <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
                  Check off finished assignments or study goals to track your completed work here.
                </p>
              </>
            ) : section === NavigationSection.Pending ? (
              <>
                <h3 className="text-base font-semibold text-slate-900">
                  All pending tasks are complete
                </h3>
                <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
                  You have no unfinished items left. Add a new task whenever the next deadline comes up.
                </p>
                <button
                  type="button"
                  onClick={onOpenCreateModal}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Task</span>
                </button>
              </>
            ) : (
              <>
                <h3 className="text-base font-semibold text-slate-900">
                  Your task list is empty
                </h3>
                <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
                  Add your first college assignment, exam reminder, or personal study task to get started.
                </p>
                <button
                  type="button"
                  onClick={onOpenCreateModal}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add First Task</span>
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {visibleTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                todayStr={todayStr}
                onToggleStatus={onToggleStatus}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
