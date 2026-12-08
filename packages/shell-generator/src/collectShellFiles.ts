import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createProjectContext } from "./createProjectContext";
import { createProjectReplacements } from "./createProjectReplacements";
import { planShellUnits } from "./planShellUnits";
import type { ProjectConfig } from "./projectConfigSchema";
import { readShellUnit } from "./readShellUnit";
import type { ShellFile } from "./ShellFile";
import { transformContextIndex } from "./transformContextIndex";
import { transformRootPackage } from "./transformRootPackage";
import { transformZapConfig } from "./transformZapConfig";

/** Every shell file for `target`, derived from HelloWorld at `templateRoot`. */
export const collectShellFiles = async (
  templateRoot: string,
  template: ProjectConfig,
  target: ProjectConfig,
): Promise<ShellFile[]> => {
  const replacements = createProjectReplacements(template, target);
  const read = (path: string) => readFile(join(templateRoot, path), "utf8");

  const copied = await Promise.all(
    planShellUnits(template, target, replacements).map((unit) =>
      readShellUnit(templateRoot, unit),
    ),
  );

  return [
    ...copied.flat(),
    {
      path: "package.json",
      content: transformRootPackage(
        await read("package.json"),
        target,
        replacements,
      ),
    },
    {
      path: "zap.yaml",
      content: transformZapConfig(
        await read("zap.yaml"),
        template,
        target,
        replacements,
      ),
    },
    {
      path: "context/index.md",
      content: transformContextIndex(
        await read("context/index.md"),
        target,
        replacements,
      ),
    },
    { path: "context/project.md", content: createProjectContext(target) },
  ].sort((left, right) => left.path.localeCompare(right.path));
};
