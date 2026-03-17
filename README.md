# TaskFlow — React Frontend

A TypeScript + React 19 frontend for the TaskFlow task management system. Connects to the Laravel 12 REST API backend.

---

## Tech Stack

| Tool | Purpose |
|---|---|
| React 19 + TypeScript | UI framework |
| Vite 8 | Dev server and build tool |
| React Router v7 | Client-side routing |
| Axios | HTTP requests to the API |
| Zustand | Global state (auth token + user) |
| TanStack Query v5 | Server state, caching, loading states |
| Material UI (MUI) v7 | UI component library |
| React Hook Form + Zod | Form handling and validation |
| dayjs | Date formatting |
| Vitest | Unit and component testing |
| Testing Library | Component rendering in tests |

---

## Prerequisites

- Node.js 20+
- The Laravel backend running on `http://localhost:8080`

---

## Getting Started

```bash
# Clone and enter the project
cd ~/Workspace/tasks-management-frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

| Variable | Description | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the Laravel API | `http://localhost:8080/api/v1` |

> Variables must be prefixed with `VITE_` to be accessible in the browser.

---

## Project Structure

```
src/
├── api/                        # All HTTP calls to the Laravel API
│   ├── axios.instance.ts       # Axios setup + request/response interceptors
│   ├── auth.api.ts             # login, register, logout, me
│   ├── tasks.api.ts            # CRUD for tasks + overdue + by-project
│   └── projects.api.ts         # CRUD for projects
│
├── components/
│   ├── common/
│   │   ├── AppLayout.tsx       # Sidebar + main content wrapper
│   │   ├── PageHeader.tsx      # Page title + subtitle + action button
│   │   └── ProtectedRoute.tsx  # Redirects to /login if not authenticated
│   ├── tasks/
│   │   ├── TaskCard.tsx        # Single task display card
│   │   ├── TaskForm.tsx        # Create / edit task form
│   │   └── TaskStatusChip.tsx  # Coloured status badge
│   └── projects/
│       ├── ProjectCard.tsx     # Single project display card
│       └── ProjectForm.tsx     # Create / edit project form
│
├── pages/
│   ├── auth/
│   │   ├── LoginPage.tsx
│   │   └── RegisterPage.tsx
│   ├── tasks/
│   │   ├── TasksPage.tsx
│   │   └── OverdueTasksPage.tsx
│   ├── projects/
│   │   ├── ProjectsPage.tsx
│   │   └── ProjectDetailPage.tsx
│   └── DashboardPage.tsx
│
├── router/
│   └── index.tsx               # All routes defined here
│
├── store/
│   └── auth.store.ts           # Zustand store — token + user persisted to localStorage
│
├── theme/
│   └── theme.ts                # MUI custom theme (colours, typography, component overrides)
│
├── types/
│   ├── auth.types.ts           # User, LoginCredentials, AuthResponse
│   ├── task.types.ts           # Task, TaskStatus, StoreTaskPayload
│   └── project.types.ts        # Project, StoreProjectPayload
│
├── utils/
│   └── date.utils.ts           # formatDate, isOverdue, formatDeadlineInput
│
└── main.tsx                    # Entry point — providers + router mounted here
```

---

## Available Scripts

```bash
# Start development server with hot reload
npm run dev

# Run all tests once (used in CI)
npm run test:run

# Run tests in watch mode (used during development)
npm test

# TypeScript type check without emitting files
npx tsc --noEmit

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

---

## Running Tests

```bash
# Run all tests once
npm run test:run

# Watch mode — re-runs on file changes
npm test
```

### Test structure

```
src/
├── api/__tests__/
│   ├── axios.instance.test.ts      # Interceptors: token attachment, 401 handling
│   ├── auth.api.test.ts            # login, register, logout, getMe
│   ├── tasks.api.test.ts           # All task API functions
│   └── projects.api.test.ts        # All project API functions
│
├── store/__tests__/
│   └── auth.store.test.ts          # Zustand store: setAuth, logout, state transitions
│
├── utils/__tests__/
│   └── date.utils.test.ts          # formatDate, isOverdue, formatDeadlineInput
│
├── components/
│   ├── common/__tests__/
│   │   └── PageHeader.test.tsx     # Snapshot + rendering + action slot
│   ├── tasks/__tests__/
│   │   ├── TaskCard.test.tsx       # Rendering, overdue state, callbacks
│   │   ├── TaskForm.test.tsx       # Validation, pre-fill, submit, cancel
│   │   └── TaskStatusChip.test.tsx # All three status variants
│   └── projects/__tests__/
│       ├── ProjectCard.test.tsx    # Rendering, click, callbacks, task count
│       └── ProjectForm.test.tsx    # Validation, pre-fill, submit, cancel
│
└── pages/
    ├── auth/__tests__/
    │   ├── LoginPage.test.tsx      # Form validation, API call, auth store, error state
    │   └── RegisterPage.test.tsx   # Form validation, API call, auth store, error state
    ├── __tests__/
    │   └── DashboardPage.test.tsx  # Stat cards, greeting, recent tasks
    ├── tasks/__tests__/
    │   ├── TasksPage.test.tsx      # CRUD, dialog open/close, empty state
    │   └── OverdueTasksPage.test.tsx
    └── projects/__tests__/
        ├── ProjectsPage.test.tsx   # CRUD, dialog open/close, empty state
        └── ProjectDetailPage.test.tsx
```

### Test tools

| Tool | Purpose |
|---|---|
| Vitest | Test runner |
| `@testing-library/react` | Render components in fake DOM |
| `@testing-library/user-event` | Simulate user interactions |
| `@testing-library/jest-dom` | Extra matchers like `toBeInTheDocument()` |
| `axios-mock-adapter` | Mock HTTP requests in API tests |
| `jsdom` | Fake browser environment |

---

## How Authentication Works

1. User submits the login form
2. `login()` sends `POST /api/v1/auth/login` to Laravel
3. Laravel returns `{ token, user }`
4. `setAuth(token, user)` saves both to Zustand + localStorage via `persist` middleware
5. Every subsequent Axios request automatically attaches `Authorization: Bearer <token>` via the request interceptor
6. If any response returns `401`, the response interceptor clears the store and redirects to `/login`

---

## How the Request Cycle Works

```
User action
  → React Hook Form validates (Zod schema)
  → TanStack Query mutation fires
  → Axios interceptor attaches Bearer token
  → HTTP request sent to Laravel API
  → Laravel validates token (Sanctum), processes request
  → Response returns to Axios
  → TanStack Query onSuccess: invalidateQueries → automatic refetch
  → UI updates
```

---

## Docker

### Files

| File | Purpose |
|---|---|
| `Dockerfile.dev` | Development image — runs Vite dev server with hot reload |
| `Dockerfile` | Production image — builds static bundle served by Nginx |
| `docker-compose.yml` | Runs the frontend container locally |

### Development (hot reload)

```bash
# Start the frontend container
docker compose up

# Start in detached mode (background)
docker compose up -d

# Stop the container
docker compose down
```

The container maps port `3001` on your machine to port `3000` inside the container.
Open `http://localhost:3001` in your browser.

Your source files are mounted as a volume — any change you make locally reflects
in the container instantly without rebuilding.

> **Note:** The backend `docker-compose.yml` lives in `tasks-management-system/`.
> Start the backend first, then the frontend.

### Running both backend and frontend

```bash
# Terminal 1 — start the backend
cd ~/Workspace/tasks-management-system
docker compose up -d

# Terminal 2 — start the frontend
cd ~/Workspace/tasks-management-frontend
docker compose up
```

### Production build

```bash
docker build -f Dockerfile -t taskflow-frontend .
docker run -p 80:80 taskflow-frontend
```

Builds a production-optimised static bundle served by Nginx on port 80.

---

## CI/CD

GitHub Actions runs on every push to `master` or any `TaskManagementSystem/**` branch, and on pull requests to `master`.

Pipeline steps:
1. Install dependencies (`npm ci`)
2. Run all tests (`npm run test:run`)
3. TypeScript type check (`tsc --noEmit`)
4. Production build (`npm run build`)

### Required GitHub Secret

| Secret | Description |
|---|---|
| `VITE_API_BASE_URL` | API base URL for production (optional — falls back to localhost) |

---

## Branch Naming Convention

Follows the same convention as the backend:

| Branch type | Pattern | Use for |
|---|---|---|
| Story | `TaskManagementSystem/Story/FeatureName` | New features |
| Bug | `TaskManagementSystem/Bug/BugDescription` | Bug fixes |
| Chore | `TaskManagementSystem/Chore/TaskDescription` | Config, CI, tooling |
| Hotfix | `TaskManagementSystem/Hotfix/Description` | Urgent production fixes |

---

## Backend

The backend Laravel API repository must be running at `http://localhost:8080`.
See the backend README for setup instructions.