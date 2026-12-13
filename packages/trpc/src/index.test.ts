import {
  createCallerFactory,
  createContext,
  createLogger,
  t,
} from "@mp-lb/helloworld-server";
import { describe, expect, it } from "vitest";
import { createAppRouter } from "./createAppRouter";

const createCaller = createCallerFactory(createAppRouter(t));

describe("appRouter", () => {
  it("reports health", async () => {
    const caller = createCaller(
      createContext(createLogger({ module: "test" })),
    );

    expect(await caller.health()).toEqual({ ok: true });
  });
});
