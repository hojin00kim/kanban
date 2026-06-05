import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { NewCardForm } from "@/components/NewCardForm";

describe("NewCardForm", () => {
  it("adds a trimmed card and closes the form", async () => {
    const onAdd = vi.fn();

    render(<NewCardForm onAdd={onAdd} />);

    await userEvent.click(screen.getByRole("button", { name: /add a card/i }));
    await userEvent.type(screen.getByPlaceholderText("Card title"), "  New card  ");
    await userEvent.type(screen.getByPlaceholderText("Details"), "  Notes  ");
    await userEvent.click(screen.getByRole("button", { name: /add card/i }));

    expect(onAdd).toHaveBeenCalledWith("New card", "Notes");
    expect(screen.getByRole("button", { name: /add a card/i })).toBeInTheDocument();
  });

  it("does not submit when the title is blank", async () => {
    const onAdd = vi.fn();

    render(<NewCardForm onAdd={onAdd} />);

    await userEvent.click(screen.getByRole("button", { name: /add a card/i }));
    await userEvent.type(screen.getByPlaceholderText("Card title"), "   ");
    await userEvent.click(screen.getByRole("button", { name: /add card/i }));

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("resets when canceled", async () => {
    render(<NewCardForm onAdd={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: /add a card/i }));
    await userEvent.type(screen.getByPlaceholderText("Card title"), "Draft");
    await userEvent.click(screen.getByRole("button", { name: /cancel/i }));
    await userEvent.click(screen.getByRole("button", { name: /add a card/i }));

    expect(screen.getByPlaceholderText("Card title")).toHaveValue("");
  });
});
