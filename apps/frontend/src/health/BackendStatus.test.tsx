import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BackendStatus } from "./BackendStatus";

const query = vi.hoisted(() => vi.fn());

vi.mock("@/api/trpcClient", () => ({
  trpcClient: { health: { query } },
}));

describe("BackendStatus", () => {
  beforeEach(() => {
    query.mockReset();
  });

  it("shows the loading state while the request is pending", () => {
    query.mockReturnValue(new Promise(() => undefined));
    render(<BackendStatus />);

    expect(screen.getByText("Contacting the backend")).toBeInTheDocument();
  });

  it("shows the backend status", async () => {
    query.mockResolvedValue({ ok: true });
    render(<BackendStatus />);

    expect(await screen.findByText("Backend connected")).toBeInTheDocument();
    expect(query).toHaveBeenCalledOnce();
  });

  it("shows an error and retries", async () => {
    query
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ ok: true });

    render(<BackendStatus />);

    await userEvent.click(await screen.findByRole("button", { name: "Retry" }));

    expect(await screen.findByText("Backend connected")).toBeInTheDocument();
    expect(query).toHaveBeenCalledTimes(2);
  });
});
