import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { AuthenticatedBoard } from "@/components/AuthenticatedBoard";
import { initialData } from "@/lib/kanban";
import * as navigation from "@/lib/navigation";

vi.mock("@/components/KanbanBoard", () => ({
  KanbanBoard: ({
    board,
    onBoardChange,
    isLoggingOut,
    isSaving,
    saveError,
    onLogout,
  }: {
    board: { columns: Array<{ title: string }> };
    onBoardChange: (nextBoard: typeof initialData) => void;
    isLoggingOut?: boolean;
    isSaving?: boolean;
    saveError?: string;
    onLogout?: () => void;
  }) => (
    <div>
      <span>{board.columns[0].title}</span>
      <span>{isLoggingOut ? "busy" : "idle"}</span>
      <span>{isSaving ? "saving" : "saved"}</span>
      {saveError ? <span>{saveError}</span> : null}
      <button type="button" onClick={() => onBoardChange(initialData)}>
        Sync board
      </button>
      <button type="button" onClick={onLogout}>
        Logout
      </button>
    </div>
  ),
}));

describe("AuthenticatedBoard", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("loads the board from the backend", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => initialData,
      })
    );

    render(<AuthenticatedBoard />);

    expect(screen.getByText("Fetching your saved board...")).toBeInTheDocument();
    expect(await screen.findByText("Backlog")).toBeInTheDocument();
  });

  it("saves board updates after load", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => initialData,
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => initialData,
        })
    );

    render(<AuthenticatedBoard />);

    await screen.findByText("Backlog");
    await userEvent.click(screen.getByRole("button", { name: "Sync board" }));

    await waitFor(() => {
      expect(fetch).toHaveBeenLastCalledWith("/api/board", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify(initialData),
      });
    });
  });

  it("shows a retry state when load fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ detail: "Load failed." }),
      })
    );

    render(<AuthenticatedBoard />);

    expect(await screen.findByText("Load failed.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
  });

  it("redirects to login when loading the board is unauthorized", async () => {
    const navigateTo = vi
      .spyOn(navigation, "navigateTo")
      .mockImplementation(() => undefined);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
      })
    );

    render(<AuthenticatedBoard />);

    await waitFor(() => {
      expect(navigateTo).toHaveBeenCalledWith("/login");
    });
  });

  it("shows a save error when persisting the board fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => initialData,
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 500,
          json: async () => ({ detail: "Save failed." }),
        })
    );

    render(<AuthenticatedBoard />);

    await screen.findByText("Backlog");
    await userEvent.click(screen.getByRole("button", { name: "Sync board" }));

    expect(await screen.findByText("Save failed.")).toBeInTheDocument();
  });

  it("logs out and redirects to login", async () => {
    const navigateTo = vi
      .spyOn(navigation, "navigateTo")
      .mockImplementation(() => undefined);
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => initialData,
        })
        .mockResolvedValueOnce({ ok: true })
    );

    render(<AuthenticatedBoard />);

    await screen.findByText("Backlog");

    await userEvent.click(screen.getByRole("button", { name: "Logout" }));

    expect(fetch).toHaveBeenLastCalledWith("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
    expect(navigateTo).toHaveBeenCalledWith("/login");
  });
});
