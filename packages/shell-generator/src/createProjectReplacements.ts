import type { ProjectConfig } from "./projectConfigSchema";
import type { Replacement } from "./Replacement";
import { toEnvName } from "./toEnvName";

/** HelloWorld's project identifiers mapped to the target project's. */
export const createProjectReplacements = (
  template: ProjectConfig,
  target: ProjectConfig,
): Replacement[] => [
  [
    `${template.packagePrefix}/${template.slug}`,
    `${target.packagePrefix}/${target.slug}`,
  ],
  [toEnvName(template.slug), toEnvName(target.slug)],
  [template.slug, target.slug],
  [template.name, target.name],
];
