import { createTRPCClient, httpBatchLink } from "@trpc/client";
import type { AppRouter } from "@mp-lb/helloworld-trpc";
import superjson from "superjson";
import { appConfig } from "@/config/appConfig";

export const trpcClient = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({ url: `${appConfig.apiUrl}/trpc`, transformer: superjson }),
  ],
});
