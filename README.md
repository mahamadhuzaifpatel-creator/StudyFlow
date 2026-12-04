# StudyFlow — Student Task Manager

StudyFlow is a responsive Student Task Manager and To-Do List web application built for college students to organize, prioritize, and track daily academic coursework, assignments, exams, and personal deadlines. All data is persisted locally in the browser using `localStorage`, requiring no backend server or database setup.

## Technologies Used

- **React 19** — Component-based user interface
- **TypeScript** — Type-safe models, validation, and task logic
- **Tailwind CSS v4** — Responsive light-mode blue-and-white styling
- **Lucide React** — Clean functional iconography
- **Vite** — Fast development server and production bundler
- **Browser LocalStorage** — Automatic client-side persistence

## Features

- **Dashboard Overview**
  - Live summary cards for Total Tasks, Pending Tasks, Completed Tasks, and Overdue Tasks
  - Automatic Task Completion Percentage progress bar and category breakdown (`College`, `Assignment`, `Exam`, `Personal`)
  - Next Deadlines panel highlighting overdue and upcoming tasks
  - Recent Tasks list with inline completion toggle, edit, and delete controls
- **Full CRUD Task Management**
  - **Create**: Add tasks with title, description, priority (`High`, `Medium`, `Low`), category (`College`, `Assignment`, `Personal`, `Exam`), and due date with form validation
  - **Read**: View tasks across dedicated sections (`Dashboard`, `All Tasks`, `Pending Tasks`, `Completed Tasks`)
  - **Update**: Edit task details, due dates, priority, category, and completion status
  - **Delete**: Delete individual tasks with a confirmation dialog, or remove all finished items using **Clear Completed Tasks**
- **Search, Filtering & Sorting**
  - Real-time search across title, description, category, and priority
  - Filter by status (`All`, `Pending`, `Completed`), priority, and category
  - Sort by due date (earliest first / latest first) or recently added
- **Additional Highlights**
  - Overdue tasks clearly highlighted with icons and relative day indicators
  - Friendly empty states for empty lists or unmatched filters
  - Success and error toast notifications for user actions
  - Preloaded with 3 starter sample tasks on first visit (fully editable and deletable; never re-seeded once cleared)
  - Responsive sidebar navigation that collapses into a mobile drawer on tablets and phones

## Project Structure

```text
├── index.html
├── package.json
├── README.md
└── src
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── types
    │   └── task.ts
    ├── utils
    │   ├── storage.ts
    │   ├── taskLogic.ts
    │   └── taskLogic.test.ts
    └── components
        ├── ConfirmDialog.tsx
        ├── DashboardView.tsx
        ├── Sidebar.tsx
        ├── TaskListView.tsx
        ├── TaskModal.tsx
        ├── TaskRow.tsx
        ├── ToastContainer.tsx
        └── TopBar.tsx
```

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher

### Installation & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open your browser to `http://localhost:3000`.

### Running Tests & Production Build

- Run unit tests for task logic and storage:
  ```bash
  npx tsx --test src/utils/taskLogic.test.ts
  ```
- Type-check the TypeScript codebase:
  ```bash
  npm run lint
  ```
- Build for production:
  ```bash
  npm run build
  ```
