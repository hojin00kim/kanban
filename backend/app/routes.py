from pathlib import Path

from fastapi import APIRouter, HTTPException, Request, status
from fastapi.responses import FileResponse, RedirectResponse, Response
from pydantic import BaseModel

from app.auth import get_authenticated_user, validate_credentials
from app.board import Board
from app.config import Settings
from app.database import get_board, save_board


def build_example_payload(settings: Settings) -> dict[str, str]:
    return {
        "message": "Hello from FastAPI.",
        "appName": settings.app_name,
        "environment": settings.app_env,
    }


def build_static_page_path(settings: Settings, *parts: str) -> Path:
    return settings.static_dir.joinpath(*parts)


class LoginRequest(BaseModel):
    username: str
    password: str


def require_authenticated_user(request: Request) -> str:
    user = get_authenticated_user(request)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    return user


def build_router(settings: Settings) -> APIRouter:
    router = APIRouter()

    @router.get("/", response_class=FileResponse, response_model=None)
    def index(request: Request) -> Response:
        if not get_authenticated_user(request):
            return RedirectResponse("/login")
        return FileResponse(build_static_page_path(settings, "index.html"))

    @router.get("/login", response_class=FileResponse, response_model=None)
    def login_page(request: Request) -> Response:
        if get_authenticated_user(request):
            return RedirectResponse("/")
        return FileResponse(build_static_page_path(settings, "login.html"))

    @router.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @router.get("/api/example")
    def example() -> dict[str, str]:
        return build_example_payload(settings)

    @router.get("/api/auth/session")
    def session_status(request: Request) -> dict[str, str | bool | None]:
        user = get_authenticated_user(request)
        return {
            "authenticated": user is not None,
            "username": user,
        }

    @router.post("/api/auth/login")
    def login(payload: LoginRequest, request: Request) -> dict[str, str | bool]:
        if not validate_credentials(payload.username, payload.password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid credentials.",
            )

        request.session["user"] = payload.username
        return {
            "authenticated": True,
            "username": payload.username,
        }

    @router.post("/api/auth/logout")
    def logout(request: Request) -> dict[str, bool]:
        request.session.clear()
        return {"authenticated": False}

    @router.get("/api/board")
    def board(request: Request) -> Board:
        username = require_authenticated_user(request)
        return get_board(settings, username)

    @router.put("/api/board")
    def update_board(payload: Board, request: Request) -> Board:
        username = require_authenticated_user(request)
        return save_board(settings, username, payload)

    return router
