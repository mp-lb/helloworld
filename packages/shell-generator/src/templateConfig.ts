import { projectConfigSchema } from "./projectConfigSchema";

/** HelloWorld's own inputs: the identifiers the generator renames. */
export const templateConfig = projectConfigSchema.parse({
  name: "HelloWorld",
  slug: "helloworld",
  emoji: "🦄",
  description:
    "The FSS Stack reference project that the setup shell is generated from.",
  packagePrefix: "@mp-lb",
  shadcnPreset: "b1a1M7Tvs",
  backendServices: ["backend"],
  frontendClients: [{ slug: "frontend", type: "react-vite" }],
  libraryPackages: ["lib", "cli"],
});
