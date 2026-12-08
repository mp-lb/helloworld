import type { ProjectConfig } from "./projectConfigSchema";
import type { Replacement } from "./Replacement";
import { replaceText } from "./replaceText";
import { toPackageName } from "./toPackageName";

type RootPackage = { scripts?: Record<string, string> };

/** Points the root `dev` script at the first backend, if there is one. */
export const transformRootPackage = (
  text: string,
  target: ProjectConfig,
  replacements: Replacement[],
) => {
  const rootPackage = JSON.parse(text) as RootPackage;
  const scripts = { ...rootPackage.scripts };
  const firstBackend = target.backendServices[0];

  if (firstBackend === undefined) {
    delete scripts.dev;
  } else {
    scripts.dev = `pnpm --filter ${toPackageName(target, firstBackend)} dev`;
  }

  return replaceText(
    `${JSON.stringify({ ...rootPackage, scripts }, null, 2)}\n`,
    replacements,
  );
};
