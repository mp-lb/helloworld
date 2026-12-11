import type { ProjectConfig } from "./projectConfigSchema";

export const hasShadcnFrontend = (config: ProjectConfig) =>
  config.shadcnPreset !== null &&
  config.frontendClients.some((frontend) => frontend.type !== "react-fumadocs");
