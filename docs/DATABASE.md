# Database Proposal

This document proposes the SQLite data model for the MVP.

## Goals

- Keep the persistence layer simple.
- Store exactly one Kanban board per signed-in user.
- Save the board as JSON so the backend can persist and return the same shape the frontend already uses.
- Support future multi-user growth without adding unnecessary tables now.

## Recommendation

Use two tables:

1. `users`
2. `boards`

The `users` table gives us a stable owner record per username.
The `boards` table stores one JSON payload per user.

## Schema

```sql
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
```

## Why This Shape

### `users`

- Needed because the app already has user-specific behavior.
- Keeps the board ownership model explicit.
- Gives us a straightforward path to real multi-user auth later.

### `boards`

- One row per user matches the MVP rule of one board per signed-in user.
- `user_id UNIQUE` enforces that rule in the database.
- `board_json` keeps the persistence format close to the current frontend shape.
- `schema_version` gives us a simple migration hook if the JSON shape changes later.

## Board JSON Shape

The JSON stored in `boards.board_json` should match the current frontend `BoardData` shape:

```json
{
  "columns": [
    {
      "id": "col-backlog",
      "title": "Backlog",
      "cardIds": ["card-1", "card-2"]
    },
    {
      "id": "col-discovery",
      "title": "Discovery",
      "cardIds": ["card-3"]
    }
  ],
  "cards": {
    "card-1": {
      "id": "card-1",
      "title": "Align roadmap themes",
      "details": "Draft quarterly themes with impact statements and metrics."
    },
    "card-2": {
      "id": "card-2",
      "title": "Gather customer signals",
      "details": "Review support tags, sales notes, and churn feedback."
    },
    "card-3": {
      "id": "card-3",
      "title": "Prototype analytics view",
      "details": "Sketch initial dashboard layout and key drill-downs."
    }
  }
}
```

## Versioning

Use `boards.schema_version` for versioning.

- MVP value: `1`
- The JSON payload itself should stay clean and only contain board data.
- If the board shape changes later, the backend can read `schema_version` and migrate as needed.

This is simpler than duplicating version metadata both inside and outside the JSON.

## Bootstrapping Rules

When the backend persistence layer is implemented:

1. If the SQLite file does not exist, create it.
2. Enable foreign keys for the SQLite connection.
3. Create `users` and `boards` if they do not exist.
4. Ensure the demo user row exists for username `user`.
5. Ensure that user has a board row.
6. If the board row does not exist, seed it with the current `initialData` payload and `schema_version = 1`.

## Expected MVP Behavior

- The login system remains hardcoded to `user` / `password`.
- The database stores the board for username `user`.
- The app reads and writes that user’s board only.
- No extra user management UI is added in the MVP.

## Example Records

### Example `users` row

```text
id: 1
username: user
created_at: 2026-06-05 19:00:00
```

### Example `boards` row

```text
id: 1
user_id: 1
schema_version: 1
board_json: {"columns":[...],"cards":{...}}
created_at: 2026-06-05 19:00:00
updated_at: 2026-06-05 19:00:00
```

## Update Strategy

For the MVP, writes should replace the entire `board_json` value.

Why:

- The frontend already works with the whole board state.
- This avoids premature complexity around partial SQL updates.
- It keeps the backend API simple for Part 6 and Part 7.

## Future Growth

This design supports later expansion without changing the MVP now:

- More users can be added by inserting more `users` rows.
- Each user can keep one board through the `user_id UNIQUE` constraint.
- If multiple boards per user are needed later, the `UNIQUE` constraint on `user_id` can be removed and a `name` column can be added to `boards`.
- If real authentication is added later, user auth fields can be added to `users` without changing the board storage model.

## Explicit Non-Goals For The MVP

- No normalized `cards` table
- No normalized `columns` table
- No board history table
- No migrations framework unless implementation complexity proves it is needed
- No stored chat history yet

## Approval Requested

If this schema looks right, the next step is Part 6: implement SQLite creation, seed the demo user and board, and add board read/write APIs on top of this model.
