import type { ProjectConfig } from "./projectConfigSchema";

/** `<scope>/<project>-<slug>`, collapsing to `<scope>/<project>` on a match. */
export const toPackageName = (
  config: Pick<ProjectConfig, "packagePrefix" | "slug">,
  slug: string,
) =>
  slug === config.slug
    ? `${config.packagePrefix}/${config.slug}`
    : `${config.packagePrefix}/${config.slug}-${slug}`;
