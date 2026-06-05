import { fetchBoard, updateBoard } from "@/lib/api";
import { initialData } from "@/lib/kanban";

describe("api helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the board on a successful fetch", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => initialData,
      })
    );

    await expect(fetchBoard()).resolves.toEqual({
      type: "success",
      board: initialData,
    });
  });

  it("returns unauthorized when board fetch is rejected by auth", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
      })
    );

    await expect(fetchBoard()).resolves.toEqual({ type: "unauthorized" });
  });

  it("falls back to the default board fetch error message when parsing fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => {
          throw new Error("bad payload");
        },
      })
    );

    await expect(fetchBoard()).resolves.toEqual({
      type: "error",
      message: "Unable to load the board.",
    });
  });

  it("uses the backend save error message when one is provided", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 422,
        json: async () => ({ detail: "Board payload invalid." }),
      })
    );

    await expect(updateBoard(initialData)).resolves.toEqual({
      type: "error",
      message: "Board payload invalid.",
    });
  });

  it("returns unauthorized when a board save loses auth", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
      })
    );

    await expect(updateBoard(initialData)).resolves.toEqual({
      type: "unauthorized",
    });
  });

  it("returns the saved board on a successful update", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => initialData,
      })
    );

    await expect(updateBoard(initialData)).resolves.toEqual({
      type: "success",
      board: initialData,
    });
  });
});
