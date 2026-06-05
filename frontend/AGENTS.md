# Frontend Guide

This directory contains the Next.js frontend for the Kanban UI. In Part 3 it is exported as static files and served by FastAPI.

## Current State

- Framework: Next.js App Router
- Language: TypeScript
- Styling: Tailwind CSS v4 plus CSS custom properties in `src/app/globals.css`
- UI behavior: static export served by FastAPI, with backend auth and persisted board data
- Board state: loaded from `GET /api/board` and saved with `PUT /api/board`
- Drag and drop: `@dnd-kit`
- Static build: `next build` with `output: "export"`
- Tests: Vitest for unit tests, Playwright for browser integration tests against the FastAPI-served build

## Important Files

- `src/app/page.tsx`: renders the Kanban board as the home page
- `src/app/login/page.tsx`: renders the demo login page
- `src/app/layout.tsx`: global layout, metadata, and font setup
- `src/app/globals.css`: shared theme tokens and global styles
- `src/components/AuthenticatedBoard.tsx`: authenticated board loader, save coordinator, and logout wrapper
- `src/components/KanbanBoard.tsx`: main board container and controlled board UI
- `src/components/KanbanColumn.tsx`: column UI, rename input, drop zone, and add-card entry point
- `src/components/KanbanCard.tsx`: sortable card UI and delete action
- `src/components/KanbanCardPreview.tsx`: drag overlay preview
- `src/components/LoginForm.tsx`: sign-in form and auth request flow
- `src/components/NewCardForm.tsx`: add-card form state and submission handling
- `src/lib/api.ts`: frontend fetch helpers for board load and save requests
- `src/lib/kanban.ts`: demo data, types, ID generation, and card move logic
- `src/lib/navigation.ts`: browser redirect helper used by auth flows
- `src/components/KanbanBoard.test.tsx`: controlled component behavior tests for rename and add/remove
- `src/components/AuthenticatedBoard.test.tsx`: async load, save, error, and redirect coverage
- `src/lib/api.test.ts`: board API helper success and failure coverage
- `src/lib/kanban.test.ts`: unit tests for board move logic
- `tests/kanban.spec.ts`: Playwright coverage for auth, load, add-card, drag-and-drop, logout, and refresh persistence
- `vitest.config.ts`: unit test config and coverage reporter setup
- `playwright.config.ts`: browser test config that starts the integrated backend-served app

## Behavior Notes

- The board currently has five columns seeded from `initialData`.
- Columns are fixed in count but their titles are editable in place.
- Cards can be added and removed.
- Cards can be dragged within a column or between columns.
- Board changes are loaded from SQLite through the backend and saved back after each supported change.
- Reloading the page after a supported change should show the persisted board state.
- There is no card edit flow yet beyond delete.
- There is no AI sidebar yet.
- The exported build output is written to `frontend/out/`.

## Working Expectations For Future Changes

- Preserve the existing visual direction unless a later approved task requires changes.
- Keep the component structure simple; lift state only when integration actually requires it.
- Prefer extending the existing board logic over replacing it wholesale.
- Add tests alongside feature work, not after.
- Maintain at least 80% unit coverage for changed frontend code.
- Add browser-level integration coverage for each user-visible workflow that changes.

## Likely Migration Boundaries

- `src/lib/kanban.ts` may still split later into shared data types plus UI-only helpers if frontend and backend schemas diverge.
- The login screen and AI sidebar should be added incrementally rather than restructuring the whole page up front.
