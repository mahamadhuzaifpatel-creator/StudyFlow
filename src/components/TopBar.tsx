import { Menu, Plus } from 'lucide-react';
import { NavigationSection } from '../types/task';

interface TopBarProps {
  activeSection: NavigationSection;
  onOpenMobileMenu: () => void;
  onOpenCreateModal: () => void;
}

const SECTION_META: Record<NavigationSection, { title: string; breadcrumb: string }> = {
  [NavigationSection.Dashboard]: {
    title: 'Dashboard',
    breadcrumb: 'Overview',
  },
  [NavigationSection.All]: {
    title: 'All Tasks',
    breadcrumb: 'Task Workspace',
  },
  [NavigationSection.Pending]: {
    title: 'Pending Tasks',
    breadcrumb: 'Active Work',
  },
  [NavigationSection.Completed]: {
    title: 'Completed Tasks',
    breadcrumb: 'Finished Work',
  },
};

export function TopBar({
  activeSection,
  onOpenMobileMenu,
  onOpenCreateModal,
}: TopBarProps) {
  const { title, breadcrumb } = SECTION_META[activeSection];

  return (
    <header className="sticky top-0 z-10 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden flex h-11 w-11 -ml-2 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex items-baseline gap-2 min-w-0">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 truncate">
            {title}
          </h1>
          <span
            className="hidden sm:inline text-sm text-slate-400 select-none"
            aria-hidden="true"
          >
            /
          </span>
          <span className="hidden sm:inline text-sm text-slate-500 truncate">
            {breadcrumb}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenCreateModal}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 active:bg-blue-800 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
      >
        <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Add Task</span>
      </button>
    </header>
  );
}
