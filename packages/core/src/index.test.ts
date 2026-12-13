import { expect, it } from "vitest";
import { healthSchema } from ".";

it("requires a positive health response", () => {
  expect(healthSchema.safeParse({ ok: false }).success).toBe(false);
});
