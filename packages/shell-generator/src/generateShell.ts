import { collectShellFiles } from "./collectShellFiles";
import type { ProjectConfig } from "./projectConfigSchema";
import { templateConfig } from "./templateConfig";
import { writeShellFiles } from "./writeShellFiles";

/**
 * Generates the FSS Stack shell for `target` into `targetRoot`, from the
 * HelloWorld project at `templateRoot`.
 */
export const generateShell = async (
  templateRoot: string,
  targetRoot: string,
  target: ProjectConfig,
) => {
  const files = await collectShellFiles(templateRoot, templateConfig, target);

  await writeShellFiles(targetRoot, files);

  return files;
};
