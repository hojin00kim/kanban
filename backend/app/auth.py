from fastapi import Request


VALID_USERNAME = "user"
VALID_PASSWORD = "password"


def validate_credentials(username: str, password: str) -> bool:
    return username == VALID_USERNAME and password == VALID_PASSWORD


def get_authenticated_user(request: Request) -> str | None:
    user = request.session.get("user")
    if isinstance(user, str) and user:
        return user
    return None
