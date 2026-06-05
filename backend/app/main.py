from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from starlette.middleware.sessions import SessionMiddleware

from app.config import Settings, get_settings
from app.database import initialize_database
from app.routes import build_router


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    initialize_database(settings)
    app = FastAPI(title=settings.app_name)
    app.add_middleware(
        SessionMiddleware,
        secret_key=settings.session_secret,
        same_site="lax",
    )
    app.include_router(build_router(settings))
    app.mount("/", StaticFiles(directory=settings.static_dir, html=True), name="frontend")
    return app


app = create_app()
