import { AlertCircle, Calendar, Check, Pencil, Trash2 } from 'lucide-react';
import { Task, TaskPriority, TaskStatus } from '../types/task';
import { formatDueDate, getRelativeDueLabel, isTaskOverdue } from '../utils/taskLogic';

interface TaskRowProps {
  task: Task;
  todayStr: string;
  onToggleStatus: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const PRIORITY_TEXT_CLASS: Record<TaskPriority, string> = {
  [TaskPriority.High]: 'text-red-700 font-semibold',
  [TaskPriority.Medium]: 'text-amber-700 font-medium',
  [TaskPriority.Low]: 'text-slate-600 font-medium',
};

export function TaskRow({
  task,
  todayStr,
  onToggleStatus,
  onEdit,
  onDelete,
}: TaskRowProps) {
  const isCompleted = task.status === TaskStatus.Completed;
  const overdue = isTaskOverdue(task, todayStr);
  const relativeDue = getRelativeDueLabel(task, todayStr);

  return (
    <article
      className={`group flex flex-col sm:flex-row sm:items-start justify-between gap-3 px-5 py-4 transition-colors duration-150 ${
        overdue
          ? 'bg-red-50/40 hover:bg-red-50/70'
          : 'bg-white hover:bg-slate-50/80'
      }`}
    >
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        {/* Completion Toggle */}
        <button
          type="button"
          role="checkbox"
          aria-checked={isCompleted}
          aria-label={
            isCompleted
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          onClick={() => onToggleStatus(task.id)}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
            isCompleted
              ? 'border-blue-600 bg-blue-600 text-white'
              : overdue
              ? 'border-red-400 bg-white hover:border-red-600'
              : 'border-slate-300 bg-white hover:border-blue-500'
          }`}
        >
          {isCompleted && <Check className="h-3.5 w-3.5 stroke-[2.75]" aria-hidden="true" />}
        </button>

        {/* Task Details */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h3
              className={`text-[15px] font-semibold leading-snug break-words ${
                isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
              }`}
            >
              {task.title}
            </h3>

            {overdue && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 whitespace-nowrap">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Overdue</span>
              </span>
            )}
          </div>

          {task.description && (
            <p
              className={`text-sm leading-relaxed break-words max-w-3xl ${
                isCompleted ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Clean unboxed inline metadata */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{task.category}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className={PRIORITY_TEXT_CLASS[task.priority]}>
              {task.priority} Priority
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span
              className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                overdue
                  ? 'text-red-700 font-semibold'
                  : isCompleted
                  ? 'text-slate-400'
                  : 'text-slate-600'
              }`}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{formatDueDate(task.dueDate)}</span>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span
              className={
                overdue
                  ? 'text-red-700 font-medium'
                  : isCompleted
                  ? 'text-emerald-700 font-medium'
                  : 'text-slate-500'
              }
            >
              {relativeDue}
            </span>
          </div>
        </div>
      </div>

      {/* Row Actions */}
      <div className="flex items-center gap-1 self-end sm:self-start shrink-0 pl-8 sm:pl-2">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap"
        >
          <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Edit</span>
        </button>

        <button
          type="button"
          onClick={() => onDelete(task)}
          aria-label={`Delete "${task.title}"`}
          className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap"
        >
          <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Delete</span>
        </button>
      </div>
    </article>
  );
}
