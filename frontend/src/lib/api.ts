import type { BoardData } from "@/lib/kanban";

const parseErrorMessage = async (response: Response, fallback: string) => {
  try {
    const payload = (await response.json()) as { detail?: string };
    return payload.detail ?? fallback;
  } catch {
    return fallback;
  }
};

export const fetchBoard = async () => {
  const response = await fetch("/api/board", {
    credentials: "same-origin",
  });

  if (response.status === 401) {
    return { type: "unauthorized" as const };
  }

  if (!response.ok) {
    return {
      type: "error" as const,
      message: await parseErrorMessage(response, "Unable to load the board."),
    };
  }

  return {
    type: "success" as const,
    board: (await response.json()) as BoardData,
  };
};

export const updateBoard = async (board: BoardData) => {
  const response = await fetch("/api/board", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "same-origin",
    body: JSON.stringify(board),
  });

  if (response.status === 401) {
    return { type: "unauthorized" as const };
  }

  if (!response.ok) {
    return {
      type: "error" as const,
      message: await parseErrorMessage(response, "Unable to save the board."),
    };
  }

  return {
    type: "success" as const,
    board: (await response.json()) as BoardData,
  };
};
