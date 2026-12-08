import type { ProjectConfig } from "./projectConfigSchema";

/** The starting `context/project.md`; setup and the project grow it. */
export const createProjectContext = (target: ProjectConfig) => `## Project

${target.emoji} ${target.name}: ${target.description}
`;
