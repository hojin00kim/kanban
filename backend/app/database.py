import json
import sqlite3
from contextlib import closing
from pathlib import Path

from app.auth import VALID_USERNAME
from app.board import Board, INITIAL_BOARD
from app.config import Settings


SCHEMA_VERSION = 1


def connect_database(database_path: Path) -> sqlite3.Connection:
    connection = sqlite3.connect(database_path)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def initialize_database(settings: Settings) -> None:
    settings.database_path.parent.mkdir(parents=True, exist_ok=True)

    with closing(connect_database(settings.database_path)) as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              username TEXT NOT NULL UNIQUE,
              created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS boards (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              user_id INTEGER NOT NULL UNIQUE,
              schema_version INTEGER NOT NULL DEFAULT 1,
              board_json TEXT NOT NULL,
              created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
              updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            """
        )
        ensure_user_board(connection, VALID_USERNAME)
        connection.commit()


def ensure_user_board(connection: sqlite3.Connection, username: str) -> None:
    connection.execute(
        "INSERT OR IGNORE INTO users (username) VALUES (?)",
        (username,),
    )
    user_row = connection.execute(
        "SELECT id FROM users WHERE username = ?",
        (username,),
    ).fetchone()
    if user_row is None:
        raise RuntimeError(f"Unable to resolve user {username}.")

    connection.execute(
        """
        INSERT OR IGNORE INTO boards (user_id, schema_version, board_json)
        VALUES (?, ?, ?)
        """,
        (
            user_row["id"],
            SCHEMA_VERSION,
            json.dumps(INITIAL_BOARD.model_dump()),
        ),
    )


def get_board(settings: Settings, username: str) -> Board:
    with closing(connect_database(settings.database_path)) as connection:
        ensure_user_board(connection, username)
        row = connection.execute(
            """
            SELECT boards.board_json
            FROM boards
            INNER JOIN users ON users.id = boards.user_id
            WHERE users.username = ?
            """,
            (username,),
        ).fetchone()
        connection.commit()

    if row is None:
        raise RuntimeError(f"Unable to resolve board for {username}.")

    return Board.model_validate_json(row["board_json"])


def save_board(settings: Settings, username: str, board: Board) -> Board:
    with closing(connect_database(settings.database_path)) as connection:
        ensure_user_board(connection, username)
        connection.execute(
            """
            UPDATE boards
            SET board_json = ?, schema_version = ?, updated_at = CURRENT_TIMESTAMP
            WHERE user_id = (
              SELECT id FROM users WHERE username = ?
            )
            """,
            (
                json.dumps(board.model_dump()),
                SCHEMA_VERSION,
                username,
            ),
        )
        connection.commit()

    return board
