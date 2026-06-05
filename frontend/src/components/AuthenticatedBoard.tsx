"use client";

import { useEffect, useRef, useState } from "react";

import { KanbanBoard } from "@/components/KanbanBoard";
import { fetchBoard, updateBoard } from "@/lib/api";
import type { BoardData } from "@/lib/kanban";
import { navigateTo } from "@/lib/navigation";

export const AuthenticatedBoard = () => {
  const [board, setBoard] = useState<BoardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const queuedBoardRef = useRef<BoardData | null>(null);
  const isSavingRef = useRef(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } finally {
      navigateTo("/login");
    }
  };

  const loadBoard = async () => {
    setIsLoading(true);
    setLoadError("");

    const result = await fetchBoard();

    if (result.type === "unauthorized") {
      navigateTo("/login");
      return;
    }

    if (result.type === "error") {
      setLoadError(result.message);
      setIsLoading(false);
      return;
    }

    setBoard(result.board);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadBoard();
  }, []);

  const flushBoardSave = async () => {
    if (isSavingRef.current) {
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setSaveError("");

    try {
      while (queuedBoardRef.current) {
        const nextBoard = queuedBoardRef.current;
        queuedBoardRef.current = null;

        const result = await updateBoard(nextBoard);

        if (result.type === "unauthorized") {
          navigateTo("/login");
          return;
        }

        if (result.type === "error") {
          setSaveError(result.message);
          return;
        }
      }
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  const handleBoardChange = (nextBoard: BoardData) => {
    setBoard(nextBoard);
    queuedBoardRef.current = nextBoard;
    setSaveError("");
    void flushBoardSave();
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="rounded-[28px] border border-[var(--stroke)] bg-white px-8 py-6 shadow-[var(--shadow)]">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--gray-text)]">
            Loading Board
          </p>
          <p className="mt-3 text-sm text-[var(--gray-text)]">
            Fetching your saved board...
          </p>
        </div>
      </main>
    );
  }

  if (!board) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="max-w-md rounded-[28px] border border-[var(--stroke)] bg-white px-8 py-6 shadow-[var(--shadow)]">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--gray-text)]">
            Board Unavailable
          </p>
          <p className="mt-3 text-sm leading-6 text-[var(--gray-text)]">
            {loadError || "Unable to load the board."}
          </p>
          <button
            type="button"
            onClick={() => {
              void loadBoard();
            }}
            className="mt-6 rounded-full bg-[var(--secondary-purple)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:brightness-110"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <KanbanBoard
      board={board}
      onBoardChange={handleBoardChange}
      isLoggingOut={isLoggingOut}
      isSaving={isSaving}
      saveError={saveError}
      onLogout={handleLogout}
    />
  );
};
