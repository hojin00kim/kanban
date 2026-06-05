# Project Plan

This document is the execution plan for the Project Management MVP.

## Working Rules

- Keep the implementation simple and local-first.
- Do not add features outside the stated MVP.
- Prove root cause before changing behavior when bugs appear.
- Use the existing frontend demo as the starting point, not as a throwaway.
- Maintain at least 80% unit test coverage for the code added or materially changed in each phase.
- Add robust integration coverage for every user-visible workflow and every backend API workflow.
- Stop for user approval after planning milestones that change architecture or data shape.

## Quality Bar

### Unit test target

- Minimum 80% coverage for statements, branches, functions, and lines in changed code.
- Frontend unit tests should cover board state updates, component behavior, form handling, login state behavior, and AI sidebar state transitions.
- Backend unit tests should cover schema validation, service logic, persistence helpers, auth/session logic, AI payload construction, and structured-output parsing.

### Integration test target

- Frontend integration and end-to-end tests should cover the happy path and at least the main failure or edge path for each completed feature.
- Backend integration tests should cover FastAPI routes against a real SQLite test database.
- Docker smoke tests should prove the final container starts cleanly and serves both UI and API routes.
- AI integration coverage should include mocked automated tests plus one explicit live connectivity check step when the OpenRouter key is available locally.

### Definition of done for each part

- Code is implemented only for the current part.
- Relevant tests are added and pass locally.
- Documentation affected by the part is updated.
- Known tradeoffs are captured briefly if they affect later parts.

## Part 1: Planning And Frontend Documentation

### Goal

Turn this plan into an actionable checklist, document the current frontend demo, and pause for approval before implementation starts.

### Checklist

- [x] Expand `docs/PLAN.md` into detailed phases with tests and success criteria.
- [x] Define the minimum 80% unit coverage expectation and integration testing standard.
- [x] Review the existing frontend demo structure and testing setup.
- [x] Create `frontend/AGENTS.md` describing the current app and its important files.
- [x] Get user approval on the enriched plan before starting Part 2.

### Tests

- Documentation review only. No code execution required.

### Success criteria

- The plan is detailed enough that each later part can be executed without re-scoping the MVP.
- The frontend guidance reflects the current codebase accurately.
- The user can approve or adjust the plan before scaffolding begins.

## Part 2: Scaffolding

### Goal

Create the initial Dockerized FastAPI app, add start and stop scripts, and prove the container can serve a simple page plus an API endpoint.

### Checklist

- [x] Create `backend/` application structure for FastAPI.
- [x] Add Python project configuration using `uv`.
- [x] Create a minimal FastAPI app with health and example API routes.
- [x] Add Docker assets to build and run the backend locally.
- [x] Add cross-platform start and stop scripts in `scripts/` for macOS, Linux, and Windows.
- [x] Serve a simple placeholder HTML page from `/` through FastAPI.
- [x] Ensure the example API route is reachable from the placeholder page.
- [x] Document how to run the scaffolded app locally.
- [x] Add backend unit tests for app startup and route behavior.
- [x] Add integration tests that boot the app in an isolated ASGI client.
- [x] Add a container smoke test path.

### Tests

- Backend unit tests for app creation and route responses.
- Backend integration tests for `/` and at least one `/api/...` route.
- Script-level verification that start and stop scripts work on their target platforms where feasible.
- Docker build and run smoke test confirming the app serves the placeholder page and API.

### Success criteria

- `docker` starts the app locally with a visible placeholder page at `/`.
- A simple backend API call succeeds from the served page and from direct HTTP access.
- Project scripts provide a clear local entry point for the next phases.

## Part 3: Add In Frontend

### Goal

Replace the placeholder page with the statically built frontend demo served by FastAPI.

### Checklist

- [x] Decide and document the static export or build artifact approach for Next.js.
- [x] Update frontend build configuration for static serving compatibility.
- [x] Add a backend static-file mount for the built frontend assets.
- [x] Ensure the Kanban board renders at `/` through FastAPI.
- [x] Preserve the existing look, colors, and core interactions.
- [x] Add or update test commands so frontend and backend checks can run predictably.
- [x] Add unit tests for any frontend refactors needed to support static serving.
- [x] Add integration tests covering the built asset serving path.
- [x] Add end-to-end tests that load the board through the backend-served site.

### Tests

- Frontend unit tests for any refactored components and utility code.
- Backend integration tests verifying static assets and index serving.
- End-to-end tests covering page load, card add/remove, and drag-and-drop through the integrated app.

### Success criteria

- The Kanban demo is served from FastAPI at `/` without requiring a separate frontend dev server.
- The current board interactions still work after integration.
- Coverage remains at or above the 80% minimum for changed code.

## Part 4: Fake User Sign-In Experience

### Goal

Add a simple login gate using the hardcoded MVP credentials and support logout.

### Checklist

- [x] Choose the simplest session mechanism that works in the local Docker app.
- [x] Add backend auth endpoints or session support for `user` / `password`.
- [x] Build a login screen shown before the board is accessible.
- [x] Protect the board route so unauthenticated users do not see the Kanban.
- [x] Add logout behavior that clears authenticated state.
- [x] Keep the UX minimal and aligned with the existing visual system.
- [x] Add frontend unit tests for login form and auth-state transitions.
- [x] Add backend unit tests for credential validation and session behavior.
- [x] Add integration tests for login success, login failure, page refresh persistence, and logout.

### Tests

- Frontend unit tests for form validation, loading state if used, and auth gating.
- Backend integration tests for login and logout routes plus protected-route behavior.
- End-to-end tests for failed login, successful login, board access, refresh persistence, and logout.

### Success criteria

- Only authenticated users can reach the Kanban UI.
- The MVP credentials work reliably.
- Logout returns the user to the login experience cleanly.

## Part 5: Database Modeling

### Goal

Define and document the SQLite schema for storing one board per user, with the board persisted as JSON.

### Checklist

- [x] Propose the SQLite schema for users, boards, and any supporting metadata.
- [x] Define how the Kanban JSON payload is stored and versioned.
- [x] Document migration and database bootstrapping expectations.
- [x] Document how the schema supports future multi-user growth without expanding MVP scope.
- [x] Add sample records and example payload shapes to the docs.
- [x] Get user approval on the database approach before implementation.
- [ ] Add unit tests for schema helpers and serialization rules if code is introduced in this phase.

### Tests

- Documentation review plus unit tests for any serialization or schema helper code added during planning.

### Success criteria

- The schema is simple, explicit, and sufficient for one board per user.
- The JSON board shape is documented clearly enough to implement backend APIs next.
- The user signs off before persistence code is added.

## Part 6: Backend

### Goal

Implement backend persistence APIs that load and mutate the board for the signed-in user.

### Checklist

- [x] Add SQLite connection and initialization logic that creates the database if missing.
- [x] Implement repository or service helpers for board read and write operations.
- [x] Add API routes to fetch the current board.
- [x] Add API routes to update board structure and card data.
- [x] Keep API contracts small and aligned with current frontend needs.
- [x] Add request and response models.
- [x] Add auth checks so users can only access their own board.
- [x] Add unit tests for persistence helpers, validation, and service logic.
- [x] Add integration tests against a temporary SQLite database for board reads and writes.

### Tests

- Backend unit tests for initialization, serialization, validation, and service functions.
- Backend integration tests for authenticated board fetch and update flows.
- Regression tests for missing database creation, invalid payloads, and unauthorized access.

### Success criteria

- The database is created automatically when absent.
- The backend can persist and return the board for the logged-in user.
- Error paths are covered and predictable.

## Part 7: Frontend Plus Backend

### Goal

Connect the frontend Kanban UI to the backend APIs so the board is persistent.

### Checklist

- [x] Replace local-only initial state with backend-loaded state.
- [x] Add frontend API helpers for board fetch and update requests.
- [x] Preserve responsive UI behavior while saving changes.
- [x] Handle initial load, save failures, and empty states simply.
- [x] Keep the current board flows working through persistence: drag-and-drop, column rename, add card, and delete card.
- [x] Add frontend unit tests for API state handling and update flows.
- [x] Add integration tests with the real FastAPI backend for persistence behavior.
- [x] Add end-to-end tests proving data survives refresh for persisted board changes.

### Tests

- Frontend unit tests for async state transitions and optimistic or sequential update logic.
- Backend integration tests for the API calls used by the UI.
- End-to-end tests for login, board load, card changes, and refresh persistence.

### Success criteria

- The UI reflects persisted backend data instead of static demo state.
- Common board actions remain reliable and understandable.
- The integrated app stays above the testing bar.

## Part 8: AI Connectivity

### Goal

Add a backend-only OpenRouter integration and prove it can complete a simple prompt.

### Checklist

- [ ] Add backend configuration loading for `OPENROUTER_API_KEY`.
- [ ] Implement a small OpenRouter client wrapper using `openai/gpt-oss-120b`.
- [ ] Add a minimal internal service or route that can trigger a simple AI request.
- [ ] Add timeout and error handling that keeps failures readable.
- [ ] Add automated tests with mocked OpenRouter responses.
- [ ] Run a local live connectivity check using a simple `2+2` prompt when credentials are present.
- [ ] Document the local setup required for AI calls.

### Tests

- Backend unit tests for request construction, response parsing, and failure handling.
- Mocked integration tests for the AI service layer.
- One manual or scripted live verification step for `2+2` using the real key in local development.

### Success criteria

- The backend can successfully call OpenRouter with the selected model.
- Failures return clear backend errors without breaking the app.
- Live connectivity is proven once the local environment is configured.

## Part 9: AI Board-Aware Structured Outputs

### Goal

Send the board JSON, user question, and conversation history to the AI and parse a structured response that may include board updates.

### Checklist

- [ ] Define the structured output schema for assistant text and optional board mutation payloads.
- [ ] Document the prompt contract and response schema briefly in `docs/`.
- [ ] Build backend prompt assembly using board JSON and chat history.
- [ ] Add backend parsing and validation for structured outputs.
- [ ] Decide how board mutations are represented so they stay simple and safe.
- [ ] Persist approved AI-generated board changes through the existing backend path.
- [ ] Add unit tests for schema validation, parsing, and mutation application.
- [ ] Add integration tests for chat requests with and without board updates.
- [ ] Add negative-path tests for malformed model outputs and no-op responses.

### Tests

- Backend unit tests for prompt building, schema validation, and board mutation translation.
- Backend integration tests using mocked AI responses for text-only, single-change, and multi-change cases.
- Regression tests for invalid structured output, unknown card targets, and partial failures.

### Success criteria

- The backend can reliably distinguish between conversational replies and board updates.
- Structured outputs are validated before touching persisted data.
- The feature remains simple enough to inspect and debug locally.

## Part 10: AI Sidebar In The UI

### Goal

Add the chat sidebar to the frontend and wire it to backend AI responses so the board updates automatically when the AI changes it.

### Checklist

- [ ] Design and build a sidebar layout that fits the current visual system.
- [ ] Add frontend chat state management for history, loading, and errors.
- [ ] Connect the sidebar to the backend AI route.
- [ ] Refresh or reconcile board state when AI-triggered changes are returned.
- [ ] Keep the board usable while chat requests are in progress.
- [ ] Add unit tests for chat UI state and board refresh behavior.
- [ ] Add integration tests for AI responses that do and do not modify the board.
- [ ] Add end-to-end tests for the full login, board, and chat workflow.

### Tests

- Frontend unit tests for sidebar rendering, send flow, disabled states, and error messaging.
- Full-stack integration tests for chat requests and board refresh logic.
- End-to-end tests for AI chat display, board mutation reflection, and recovery from failed AI calls.

### Success criteria

- Users can chat with the AI from the sidebar without leaving the board.
- AI changes appear in the board automatically after a successful response.
- The final MVP feels coherent, stable, and well-tested in local Docker execution.
