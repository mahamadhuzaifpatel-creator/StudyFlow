import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import {
  Task,
  TaskCategory,
  TaskFormData,
  TaskPriority,
  TaskStatus,
  TaskValidationErrors,
} from '../types/task';
import { getOffsetDateString, validateTaskInput } from '../utils/taskLogic';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  onClose: () => void;
  onSubmit: (data: TaskFormData, existingTaskId?: string) => void;
}

function getInitialFormState(editingTask: Task | null): TaskFormData {
  if (editingTask) {
    return {
      title: editingTask.title,
      description: editingTask.description,
      priority: editingTask.priority,
      category: editingTask.category,
      dueDate: editingTask.dueDate,
      status: editingTask.status,
    };
  }
  return {
    title: '',
    description: '',
    priority: TaskPriority.Medium,
    category: TaskCategory.Assignment,
    dueDate: getOffsetDateString(2),
    status: TaskStatus.Pending,
  };
}

export function TaskModal({
  isOpen,
  editingTask,
  onClose,
  onSubmit,
}: TaskModalProps) {
  const [formData, setFormData] = useState<TaskFormData>(() =>
    getInitialFormState(editingTask)
  );
  const [errors, setErrors] = useState<TaskValidationErrors>({});
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialFormState(editingTask));
      setErrors({});
      requestAnimationFrame(() => {
        titleInputRef.current?.focus();
      });
    }
  }, [isOpen, editingTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEditing = Boolean(editingTask);

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateTaskInput(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (validationErrors.title) {
        titleInputRef.current?.focus();
      }
      return;
    }

    onSubmit(
      {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
      },
      editingTask?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Panel */}
      <div className="relative w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2
              id="task-modal-title"
              className="text-lg font-bold tracking-tight text-slate-900"
            >
              {isEditing ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEditing
                ? 'Update task details, deadline, or completion status.'
                : 'Add an assignment, exam, or study item to your schedule.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} noValidate className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Task Title <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title"
              type="text"
              value={formData.title}
              onChange={(e) => {
                setFormData({ ...formData, title: e.target.value });
                if (errors.title) {
                  setErrors({ ...errors, title: undefined });
                }
              }}
              placeholder="e.g., Submit Computer Networks Lab Report"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
              className={`w-full h-10 rounded-lg border px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.title
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-200 bg-white focus:border-blue-500 focus:ring-blue-500/20'
              }`}
            />
            {errors.title && (
              <p
                id="task-title-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.title}</span>
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-description"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={formData.description}
              onChange={(e) => {
                setFormData({ ...formData, description: e.target.value });
                if (errors.description) {
                  setErrors({ ...errors, description: undefined });
                }
              }}
              placeholder="Add syllabus chapters, submission links, or grading checklist..."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'task-description-error' : undefined
              }
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors resize-none ${
                errors.description
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-slate-200 bg-white focus:border-blue-500 focus:ring-blue-500/20'
              }`}
            />
            {errors.description && (
              <p
                id="task-description-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.description}</span>
              </p>
            )}
          </div>

          {/* Priority & Category Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-priority"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Priority
              </label>
              <select
                id="task-priority"
                value={formData.priority}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    priority: e.target.value as TaskPriority,
                  })
                }
                className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value={TaskPriority.High}>High</option>
                <option value={TaskPriority.Medium}>Medium</option>
                <option value={TaskPriority.Low}>Low</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="task-category"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Category
              </label>
              <select
                id="task-category"
                value={formData.category}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value as TaskCategory,
                  })
                }
                className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value={TaskCategory.College}>College</option>
                <option value={TaskCategory.Assignment}>Assignment</option>
                <option value={TaskCategory.Personal}>Personal</option>
                <option value={TaskCategory.Exam}>Exam</option>
              </select>
            </div>
          </div>

          {/* Due Date & Status Grid */}
          <div className={`grid grid-cols-1 ${isEditing ? 'sm:grid-cols-2' : ''} gap-4`}>
            <div>
              <label
                htmlFor="task-due-date"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Due Date <span className="text-red-600" aria-hidden="true">*</span>
              </label>
              <input
                id="task-due-date"
                type="date"
                value={formData.dueDate}
                onChange={(e) => {
                  setFormData({ ...formData, dueDate: e.target.value });
                  if (errors.dueDate) {
                    setErrors({ ...errors, dueDate: undefined });
                  }
                }}
                aria-invalid={Boolean(errors.dueDate)}
                aria-describedby={errors.dueDate ? 'task-date-error' : undefined}
                className={`w-full h-10 rounded-lg border px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 transition-colors ${
                  errors.dueDate
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-slate-200 bg-white focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />
              {errors.dueDate && (
                <p
                  id="task-date-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.dueDate}</span>
                </p>
              )}
            </div>

            {isEditing && (
              <div>
                <label
                  htmlFor="task-status"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Task Status
                </label>
                <select
                  id="task-status"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as TaskStatus,
                    })
                  }
                  className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value={TaskStatus.Pending}>Pending</option>
                  <option value={TaskStatus.Completed}>Completed</option>
                </select>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {isEditing ? 'Save Changes' : 'Save Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
