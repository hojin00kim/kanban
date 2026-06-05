import { render, screen } from "@testing-library/react";

import Home from "@/app/page";

vi.mock("@/components/AuthenticatedBoard", () => ({
  AuthenticatedBoard: () => <div data-testid="authenticated-board">Board</div>,
}));

describe("Home", () => {
  it("renders the kanban board", () => {
    render(<Home />);

    expect(screen.getByTestId("authenticated-board")).toBeInTheDocument();
  });
});
