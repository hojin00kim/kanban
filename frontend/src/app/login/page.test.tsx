import { render, screen } from "@testing-library/react";

import LoginPage from "@/app/login/page";

vi.mock("@/components/LoginForm", () => ({
  LoginForm: () => <div data-testid="login-form">Login form</div>,
}));

describe("LoginPage", () => {
  it("renders the login copy and form", () => {
    render(<LoginPage />);

    expect(
      screen.getByRole("heading", { name: /sign in to open your kanban board/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId("login-form")).toBeInTheDocument();
    expect(screen.getByText("user")).toBeInTheDocument();
    expect(screen.getByText("password")).toBeInTheDocument();
  });
});
