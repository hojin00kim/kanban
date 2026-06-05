from pathlib import Path

import pytest
from httpx import ASGITransport, AsyncClient

from app.auth import get_authenticated_user, validate_credentials
from app.board import Board
from app.config import Settings, get_settings
from app.database import connect_database, get_board, initialize_database, save_board
from app.main import create_app
from app.routes import build_example_payload


def test_build_example_payload_uses_settings_values() -> None:
    settings = Settings(
        app_name="Example App",
        app_env="test",
        static_dir=Path("/tmp"),
        database_path=Path("/tmp/test.db"),
        session_secret="test-secret",
    )

    assert build_example_payload(settings) == {
        "message": "Hello from FastAPI.",
        "appName": "Example App",
        "environment": "test",
    }


def test_create_app_sets_expected_title() -> None:
    app = create_app()

    assert app.title == "Project Management MVP"


def test_validate_credentials_accepts_only_demo_login() -> None:
    assert validate_credentials("user", "password") is True
    assert validate_credentials("user", "wrong") is False


def test_get_authenticated_user_reads_string_value() -> None:
    request = type("Request", (), {"session": {"user": "user"}})()

    assert get_authenticated_user(request) == "user"


def test_get_settings_uses_frontend_static_override(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    (tmp_path / "index.html").write_text("kanban", encoding="utf-8")
    monkeypatch.setenv("FRONTEND_STATIC_DIR", str(tmp_path))

    settings = get_settings()

    assert settings.static_dir == tmp_path


def test_get_settings_uses_database_override(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path / "kanban.db"))

    settings = get_settings()

    assert settings.database_path == tmp_path / "kanban.db"


def test_get_settings_sets_default_session_secret(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("SESSION_SECRET", raising=False)

    settings = get_settings()

    assert settings.session_secret == "local-dev-session-secret"


def test_initialize_database_creates_file_and_seeded_board(tmp_path: Path) -> None:
    settings = Settings(
        app_name="Example App",
        app_env="test",
        static_dir=tmp_path,
        database_path=tmp_path / "data" / "pm.db",
        session_secret="test-secret",
    )

    initialize_database(settings)

    assert settings.database_path.exists()
    board = get_board(settings, "user")
    assert board.columns[0].id == "col-backlog"
    assert board.cards["card-1"].title == "Align roadmap themes"


def test_save_board_persists_changes(tmp_path: Path) -> None:
    settings = Settings(
        app_name="Example App",
        app_env="test",
        static_dir=tmp_path,
        database_path=tmp_path / "data" / "pm.db",
        session_secret="test-secret",
    )
    initialize_database(settings)

    board = get_board(settings, "user")
    updated_board = board.model_copy(
        update={
            "columns": [
                column.model_copy(update={"title": "Renamed Backlog"})
                if column.id == "col-backlog"
                else column
                for column in board.columns
            ]
        }
    )

    save_board(settings, "user", updated_board)

    persisted_board = get_board(settings, "user")
    assert persisted_board.columns[0].title == "Renamed Backlog"


def test_connect_database_enables_foreign_keys(tmp_path: Path) -> None:
    database_path = tmp_path / "board.db"

    with connect_database(database_path) as connection:
        foreign_keys = connection.execute("PRAGMA foreign_keys").fetchone()[0]

    assert foreign_keys == 1


@pytest.mark.anyio
async def test_health_route_returns_ok() -> None:
    async with AsyncClient(
        transport=ASGITransport(app=create_app()),
        base_url="http://testserver",
    ) as client:
        response = await client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
