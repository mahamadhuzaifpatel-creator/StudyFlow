import React, { useEffect } from 'react';
import {
  CheckCircle2,
  Clock,
  GraduationCap,
  LayoutDashboard,
  ListTodo,
  Trash2,
  X,
} from 'lucide-react';
import { NavigationSection, TaskStats } from '../types/task';

interface SidebarProps {
  activeSection: NavigationSection;
  onSelectSection: (section: NavigationSection) => void;
  stats: TaskStats;
  isOpen: boolean;
  onClose: () => void;
  onRequestClearCompleted: () => void;
}

interface NavItemConfig {
  id: NavigationSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  stats,
  isOpen,
  onClose,
  onRequestClearCompleted,
}: SidebarProps) {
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

  const navItems: NavItemConfig[] = [
    {
      id: NavigationSection.Dashboard,
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: NavigationSection.All,
      label: 'All Tasks',
      icon: ListTodo,
      count: stats.total,
    },
    {
      id: NavigationSection.Pending,
      label: 'Pending Tasks',
      icon: Clock,
      count: stats.pending,
    },
    {
      id: NavigationSection.Completed,
      label: 'Completed Tasks',
      icon: CheckCircle2,
      count: stats.completed,
    },
  ];

  const handleNavClick = (section: NavigationSection) => {
    onSelectSection(section);
    onClose();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100">
        <button
          type="button"
          onClick={() => handleNavClick(NavigationSection.Dashboard)}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shrink-0">
            <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            StudyFlow
          </span>
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Primary navigation */}
      <nav aria-label="Main navigation" className="flex-1 px-3 py-5 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 transition-colors duration-150 ${
                    isActive ? 'text-blue-600' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>

              {typeof item.count === 'number' && (
                <span
                  className={`font-mono text-xs tabular-nums transition-colors duration-150 ${
                    isActive ? 'text-blue-700 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom progress summary & clear completed utility */}
      <div className="p-4 border-t border-slate-100 space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">Overall Progress</span>
            <span className="font-mono font-semibold tabular-nums text-blue-700">
              {stats.completionRate}%
            </span>
          </div>
          <div
            className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden"
            role="progressbar"
            aria-label="Overall task completion progress"
            aria-valuenow={stats.completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-blue-600 rounded-full transition-transform duration-200 origin-left"
              style={{
                width: '100%',
                transform: `scaleX(${stats.completionRate / 100})`,
              }}
            />
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            {stats.completed} of {stats.total} {stats.total === 1 ? 'task' : 'tasks'} completed
          </p>
        </div>

        {stats.completed > 0 && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestClearCompleted();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg border border-slate-200 hover:border-red-200 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Clear Completed ({stats.completed})</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
