import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GreetingView } from "./GreetingView";

const mutate = vi.hoisted(() => vi.fn());

vi.mock("@/api/trpcClient", () => ({
  trpcClient: { greet: { mutate } },
}));

describe("GreetingView", () => {
  beforeEach(() => {
    mutate.mockReset();
  });

  it("shows the loading state while the request is pending", () => {
    mutate.mockReturnValue(new Promise(() => undefined));
    render(<GreetingView name="world" />);

    expect(screen.getByText("Contacting the backend")).toBeInTheDocument();
  });

  it("shows the greeting from the backend", async () => {
    mutate.mockResolvedValue({ message: "Hello, world." });
    render(<GreetingView name="world" />);

    expect(await screen.findByText("Hello, world.")).toBeInTheDocument();
    expect(mutate).toHaveBeenCalledWith({ name: "world" });
  });

  it("shows an error and retries", async () => {
    mutate
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ message: "Hello, world." });

    render(<GreetingView name="world" />);

    await userEvent.click(await screen.findByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Hello, world.")).toBeInTheDocument();
    expect(mutate).toHaveBeenCalledTimes(2);
  });
});
