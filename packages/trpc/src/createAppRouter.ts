import { healthSchema } from "@mp-lb/helloworld-core";
import type { TRPCInstance } from "@mp-lb/helloworld-server";

export const createAppRouter = (t: TRPCInstance) =>
  t.router({
    health: t.procedure
      .output(healthSchema)
      .query(() => ({ ok: true as const })),
  });

export type AppRouter = ReturnType<typeof createAppRouter>;
