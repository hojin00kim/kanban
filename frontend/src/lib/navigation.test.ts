import { navigateTo } from "@/lib/navigation";

describe("navigateTo", () => {
  it("delegates to window.location.assign", () => {
    const assign = vi.fn();

    Object.defineProperty(window, "location", {
      value: { assign },
      configurable: true,
    });

    navigateTo("/login");

    expect(assign).toHaveBeenCalledWith("/login");
  });
});
