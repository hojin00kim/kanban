import os
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Settings:
    app_name: str
    app_env: str
    static_dir: Path
    database_path: Path
    session_secret: str


def _resolve_static_dir(project_root: Path) -> Path:
    configured_dir = os.getenv("FRONTEND_STATIC_DIR")
    if configured_dir:
        candidate = Path(configured_dir)
        if not candidate.is_absolute():
            candidate = project_root / candidate
        if candidate.exists():
            return candidate

    frontend_export_dir = project_root / "frontend" / "out"
    if frontend_export_dir.exists():
        return frontend_export_dir

    return project_root / "backend" / "static"


def _resolve_database_path(project_root: Path) -> Path:
    configured_path = os.getenv("DATABASE_PATH")
    if configured_path:
        candidate = Path(configured_path)
        if not candidate.is_absolute():
            candidate = project_root / candidate
        return candidate

    return project_root / "data" / "pm.db"


def get_settings() -> Settings:
    project_root = Path(__file__).resolve().parents[2]
    return Settings(
        app_name="Project Management MVP",
        app_env=os.getenv("APP_ENV", "local"),
        static_dir=_resolve_static_dir(project_root),
        database_path=_resolve_database_path(project_root),
        session_secret=os.getenv("SESSION_SECRET", "local-dev-session-secret"),
    )
