import { describe, expect, it } from "vitest";
import { runCli } from ".";

describe("cli", () => {
  it("uses the provided name", () => {
    expect(runCli(["Developer"])).toBe("Hello, Developer.");
  });

  it("falls back to a default name", () => {
    expect(runCli([])).toBe("Hello, world.");
  });
});
