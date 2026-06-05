# Project Management MVP

## Part 2 Scaffold

Start the local Docker app:

```bash
./scripts/start-linux.sh
```

Or on macOS:

```bash
./scripts/start-mac.sh
```

Or on Windows:

```bat
scripts\start-windows.bat
```

Stop it with the matching `stop-*` script.

The scaffolded app serves:

- `http://127.0.0.1:8000/`
- `http://127.0.0.1:8000/login`
- `http://127.0.0.1:8000/api/health`
- `http://127.0.0.1:8000/api/example`
- `http://127.0.0.1:8000/api/board`

Run the smoke test after startup:

```bash
./scripts/smoke-test.sh
```

Backend tests:

```bash
cd backend
uv run pytest
```

Frontend checks:

```bash
cd frontend
npm ci
npm run test:unit:coverage
npm run test:e2e
```

Demo credentials:

- Username: `user`
- Password: `password`

Persistence:

- SQLite file: `data/pm.db`
- Board API: authenticated `GET /api/board` and `PUT /api/board`
- Board UI: loads persisted state after login and saves supported board changes automatically
