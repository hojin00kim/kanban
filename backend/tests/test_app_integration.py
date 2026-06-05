from pathlib import Path

import pytest
from httpx import ASGITransport, AsyncClient

from app.board import Board
from app.config import Settings
from app.main import create_app


def build_settings(static_dir: Path, database_path: Path) -> Settings:
    return Settings(
        app_name="Project Management MVP",
        app_env="test",
        static_dir=static_dir,
        database_path=database_path,
        session_secret="test-secret",
    )


@pytest.mark.anyio
async def test_root_serves_static_index(tmp_path: Path) -> None:
    database_path = tmp_path / "pm.db"
    (tmp_path / "index.html").write_text(
        "<!doctype html><html><body><h1>Kanban Studio</h1></body></html>",
        encoding="utf-8",
    )
    (tmp_path / "login.html").write_text(
        "<!doctype html><html><body><h1>Login</h1></body></html>",
        encoding="utf-8",
    )
    async with AsyncClient(
        transport=ASGITransport(
            app=create_app(build_settings(tmp_path, database_path))
        ),
        base_url="http://testserver",
        follow_redirects=False,
    ) as client:
        response = await client.get("/")

    assert response.status_code == 307
    assert response.headers["location"] == "/login"


@pytest.mark.anyio
async def test_static_assets_are_served(tmp_path: Path) -> None:
    database_path = tmp_path / "pm.db"
    (tmp_path / "index.html").write_text("<html></html>", encoding="utf-8")
    (tmp_path / "login.html").write_text(
        "<!doctype html><html><body><h1>Login</h1></body></html>",
        encoding="utf-8",
    )
    (tmp_path / "_next").mkdir()
    (tmp_path / "_next" / "app.js").write_text("console.log('ready');", encoding="utf-8")

    async with AsyncClient(
        transport=ASGITransport(
            app=create_app(build_settings(tmp_path, database_path))
        ),
        base_url="http://testserver",
    ) as client:
        response = await client.get("/_next/app.js")

    assert response.status_code == 200
    assert "console.log('ready');" in response.text


@pytest.mark.anyio
async def test_example_route_returns_expected_payload() -> None:
    async with AsyncClient(
        transport=ASGITransport(app=create_app()),
        base_url="http://testserver",
    ) as client:
        response = await client.get("/api/example")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Hello from FastAPI.",
        "appName": "Project Management MVP",
        "environment": "local",
    }


@pytest.mark.anyio
async def test_login_page_serves_for_unauthenticated_user(tmp_path: Path) -> None:
    database_path = tmp_path / "pm.db"
    (tmp_path / "index.html").write_text("<html></html>", encoding="utf-8")
    (tmp_path / "login.html").write_text(
        "<!doctype html><html><body><h1>Login</h1></body></html>",
        encoding="utf-8",
    )

    async with AsyncClient(
        transport=ASGITransport(
            app=create_app(build_settings(tmp_path, database_path))
        ),
        base_url="http://testserver",
    ) as client:
        response = await client.get("/login")

    assert response.status_code == 200
    assert "Login" in response.text


@pytest.mark.anyio
async def test_login_logout_and_refresh_persistence(tmp_path: Path) -> None:
    database_path = tmp_path / "pm.db"
    (tmp_path / "index.html").write_text(
        "<!doctype html><html><body><h1>Kanban Studio</h1></body></html>",
        encoding="utf-8",
    )
    (tmp_path / "login.html").write_text(
        "<!doctype html><html><body><h1>Login</h1></body></html>",
        encoding="utf-8",
    )

    async with AsyncClient(
        transport=ASGITransport(
            app=create_app(build_settings(tmp_path, database_path))
        ),
        base_url="http://testserver",
        follow_redirects=False,
    ) as client:
        login_response = await client.post(
            "/api/auth/login",
            json={"username": "user", "password": "password"},
        )
        root_response = await client.get("/")
        login_page_response = await client.get("/login")
        session_response = await client.get("/api/auth/session")
        logout_response = await client.post("/api/auth/logout")
        redirect_after_logout = await client.get("/")

    assert login_response.status_code == 200
    assert login_response.json() == {"authenticated": True, "username": "user"}
    assert root_response.status_code == 200
    assert "Kanban Studio" in root_response.text
    assert login_page_response.status_code == 307
    assert login_page_response.headers["location"] == "/"
    assert session_response.json() == {"authenticated": True, "username": "user"}
    assert logout_response.json() == {"authenticated": False}
    assert redirect_after_logout.status_code == 307
    assert redirect_after_logout.headers["location"] == "/login"


@pytest.mark.anyio
async def test_unauthenticated_board_api_is_rejected(tmp_path: Path) -> None:
    database_path = tmp_path / "pm.db"
    (tmp_path / "index.html").write_text("<html></html>", encoding="utf-8")
    (tmp_path / "login.html").write_text("<html></html>", encoding="utf-8")

    async with AsyncClient(
        transport=ASGITransport(
            app=create_app(build_settings(tmp_path, database_path))
        ),
        base_url="http://testserver",
    ) as client:
        response = await client.get("/api/board")

    assert response.status_code == 401
    assert response.json() == {"detail": "Authentication required."}


@pytest.mark.anyio
async def test_authenticated_board_api_returns_seeded_board(tmp_path: Path) -> None:
    database_path = tmp_path / "pm.db"
    (tmp_path / "index.html").write_text("<html></html>", encoding="utf-8")
    (tmp_path / "login.html").write_text("<html></html>", encoding="utf-8")

    async with AsyncClient(
        transport=ASGITransport(
            app=create_app(build_settings(tmp_path, database_path))
        ),
        base_url="http://testserver",
    ) as client:
        await client.post("/api/auth/login", json={"username": "user", "password": "password"})
        response = await client.get("/api/board")

    assert response.status_code == 200
    payload = response.json()
    assert payload["columns"][0]["id"] == "col-backlog"
    assert payload["cards"]["card-1"]["title"] == "Align roadmap themes"


@pytest.mark.anyio
async def test_board_update_persists_for_authenticated_user(tmp_path: Path) -> None:
    database_path = tmp_path / "pm.db"
    (tmp_path / "index.html").write_text("<html></html>", encoding="utf-8")
    (tmp_path / "login.html").write_text("<html></html>", encoding="utf-8")

    async with AsyncClient(
        transport=ASGITransport(
            app=create_app(build_settings(tmp_path, database_path))
        ),
        base_url="http://testserver",
    ) as client:
        await client.post("/api/auth/login", json={"username": "user", "password": "password"})
        current_board = Board.model_validate((await client.get("/api/board")).json())
        updated_board = current_board.model_copy(
            update={
                "columns": [
                    column.model_copy(update={"title": "Priority Queue"})
                    if column.id == "col-backlog"
                    else column
                    for column in current_board.columns
                ]
            }
        )

        update_response = await client.put(
            "/api/board",
            json=updated_board.model_dump(),
        )
        persisted_response = await client.get("/api/board")

    assert update_response.status_code == 200
    assert update_response.json()["columns"][0]["title"] == "Priority Queue"
    assert persisted_response.json()["columns"][0]["title"] == "Priority Queue"


@pytest.mark.anyio
async def test_invalid_board_payload_returns_validation_error(tmp_path: Path) -> None:
    database_path = tmp_path / "pm.db"
    (tmp_path / "index.html").write_text("<html></html>", encoding="utf-8")
    (tmp_path / "login.html").write_text("<html></html>", encoding="utf-8")

    async with AsyncClient(
        transport=ASGITransport(
            app=create_app(build_settings(tmp_path, database_path))
        ),
        base_url="http://testserver",
    ) as client:
        await client.post("/api/auth/login", json={"username": "user", "password": "password"})
        response = await client.put(
            "/api/board",
            json={"columns": [], "cards": []},
        )

    assert response.status_code == 422


@pytest.mark.anyio
async def test_invalid_login_returns_unauthorized() -> None:
    async with AsyncClient(
        transport=ASGITransport(app=create_app()),
        base_url="http://testserver",
    ) as client:
        response = await client.post(
            "/api/auth/login",
            json={"username": "wrong", "password": "bad"},
        )

    assert response.status_code == 401
    assert response.json() == {"detail": "Invalid credentials."}
