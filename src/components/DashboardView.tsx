import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  ListChecks,
  Plus,
} from 'lucide-react';
import {
  NavigationSection,
  Task,
  TaskCategory,
  TaskStats,
  TaskStatus,
} from '../types/task';
import { formatDueDate, getRelativeDueLabel, isTaskOverdue } from '../utils/taskLogic';
import { TaskRow } from './TaskRow';

interface DashboardViewProps {
  tasks: Task[];
  stats: TaskStats;
  todayStr: string;
  onNavigate: (section: NavigationSection) => void;
  onOpenCreateModal: () => void;
  onToggleStatus: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
}

const CATEGORIES: TaskCategory[] = [
  TaskCategory.College,
  TaskCategory.Assignment,
  TaskCategory.Exam,
  TaskCategory.Personal,
];

export function DashboardView({
  tasks,
  stats,
  todayStr,
  onNavigate,
  onOpenCreateModal,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
}: DashboardViewProps) {
  const recentTasks = [...tasks]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const urgentDeadlines = tasks
    .filter((task) => task.status === TaskStatus.Pending)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      detail: 'Across all categories',
      icon: ListChecks,
      iconBg: 'bg-blue-50 text-blue-600',
      valueColor: 'text-slate-900',
      targetSection: NavigationSection.All,
    },
    {
      label: 'Pending Tasks',
      value: stats.pending,
      detail: 'In progress or upcoming',
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-700',
      valueColor: 'text-slate-900',
      targetSection: NavigationSection.Pending,
    },
    {
      label: 'Completed Tasks',
      value: stats.completed,
      detail: `${stats.completionRate}% completion rate`,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50 text-emerald-700',
      valueColor: 'text-slate-900',
      targetSection: NavigationSection.Completed,
    },
    {
      label: 'Overdue Tasks',
      value: stats.overdue,
      detail: stats.overdue > 0 ? 'Needs immediate attention' : 'All deadlines on track',
      icon: AlertTriangle,
      iconBg: stats.overdue > 0 ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-500',
      valueColor: stats.overdue > 0 ? 'text-red-700' : 'text-slate-900',
      targetSection: NavigationSection.Pending,
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Stat Grid */}
      <section aria-label="Task statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                aria-label={`${card.label}: ${card.value}. ${card.detail}`}
                onClick={() => onNavigate(card.targetSection)}
                className="text-left bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-blue-300 hover:shadow-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-500">{card.label}</p>
                    <p
                      className={`text-3xl font-bold tracking-tight font-mono tabular-nums ${card.valueColor}`}
                    >
                      {card.value}
                    </p>
                  </div>
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-lg shrink-0 ${card.iconBg}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-500">{card.detail}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Progress & Upcoming Deadlines Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Completion Progress & Category Distribution */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Task Completion Progress
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Track your academic momentum across coursework and exams.
                </p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-bold font-mono tabular-nums text-blue-700">
                  {stats.completionRate}%
                </span>
                <p className="text-xs text-slate-500 tabular-nums">
                  {stats.completed} / {stats.total} completed
                </p>
              </div>
            </div>

            <div
              className="h-3 w-full rounded-full bg-slate-100 overflow-hidden"
              role="progressbar"
              aria-label="Dashboard task completion percentage"
              aria-valuenow={stats.completionRate}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-transform duration-200 origin-left"
                style={{
                  width: '100%',
                  transform: `scaleX(${stats.completionRate / 100})`,
                }}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500 mb-3">
              Breakdown by Category
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
              {CATEGORIES.map((category) => {
                const bucket = stats.byCategory[category];
                const pct =
                  bucket.total === 0
                    ? 0
                    : Math.round((bucket.completed / bucket.total) * 100);
                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">{category}</span>
                      <span className="text-xs font-mono tabular-nums text-slate-500">
                        {bucket.completed}/{bucket.total} done
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-500 transition-transform duration-200 origin-left"
                        style={{
                          width: '100%',
                          transform: `scaleX(${pct / 100})`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Upcoming & Overdue Deadlines */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4.5 w-4.5 text-blue-600 shrink-0" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">Next Deadlines</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(NavigationSection.Pending)}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded whitespace-nowrap"
            >
              View pending
            </button>
          </div>

          {urgentDeadlines.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-2">
              <CheckCircle2 className="h-8 w-8 text-emerald-600 mb-2" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-900">All caught up</p>
              <p className="text-xs text-slate-500 mt-1">
                No pending deadlines right now.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 mt-1 flex-1">
              {urgentDeadlines.map((task) => {
                const overdue = isTaskOverdue(task, todayStr);
                return (
                  <li key={task.id} className="py-3 first:pt-2 last:pb-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      className="w-full text-left group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <p className="text-sm font-medium text-slate-900 group-hover:text-blue-700 transition-colors truncate">
                        {task.title}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-500 truncate">
                          {task.category} · {task.priority}
                        </span>
                        <span
                          className={`font-mono tabular-nums whitespace-nowrap shrink-0 ${
                            overdue ? 'text-red-700 font-semibold' : 'text-slate-600'
                          }`}
                        >
                          {overdue ? getRelativeDueLabel(task, todayStr) : formatDueDate(task.dueDate)}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Recent Tasks Section */}
      <section
        aria-label="Recent tasks"
        className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent Tasks</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Your latest assignments, exams, and study items
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(NavigationSection.All)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md px-2 py-1 whitespace-nowrap shrink-0"
          >
            <span>All Tasks</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {recentTasks.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 mb-3">
              <ListChecks className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">No tasks yet</h3>
            <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
              Start organizing your semester by adding your first assignment, exam prep item, or personal goal.
            </p>
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Your First Task</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentTasks.map((task) => (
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
