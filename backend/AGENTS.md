# Backend Guide

This directory contains the FastAPI backend for the Project Management MVP.

## Current State

- Framework: FastAPI
- Python packaging: `pyproject.toml` with `uv`
- Entry point: `app.main`
- Serving: static frontend assets at `/` and JSON API routes under `/api`
- Persistence: SQLite database with one JSON board per user
- Auth: session-cookie login for the demo `user` / `password` credentials
- AI: not implemented yet

## Important Files

- `pyproject.toml`: backend dependencies and test configuration
- `app/auth.py`: demo credential validation and session user lookup
- `app/board.py`: backend board models and seeded initial board data
- `app/config.py`: small settings object for app metadata and static path resolution
- `app/database.py`: SQLite initialization, seeding, and board read/write helpers
- `app/routes.py`: API route registration, auth routes, board APIs, and page gating for `/` and `/login`
- `app/main.py`: FastAPI app factory, database initialization, API wiring, and static mount setup
- `static/index.html`: fallback placeholder page used before a frontend export exists
- `tests/test_app_unit.py`: unit tests for app wiring and helper behavior
- `tests/test_app_integration.py`: integration tests for `/`, `/api/health`, and `/api/example`

## Working Expectations

- Keep backend structure simple until the database and auth phases require more.
- Prefer adding thin service or repository layers only when repeated logic appears.
- Add tests with each backend feature and keep changed backend code above 80% unit coverage.
- Treat `/api/example` as scaffolding that will likely disappear once the app is fully board- and AI-driven.
