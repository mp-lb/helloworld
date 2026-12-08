import { collectShellFiles } from "./collectShellFiles";
import { readProjectConfig } from "./readProjectConfig";
import { writeShellFiles } from "./writeShellFiles";

/**
 * Generates the FSS Stack shell for the project whose `fssstack.yaml` is in
 * `targetRoot`, from the HelloWorld project at `templateRoot`.
 */
export const generateShell = async (
  templateRoot: string,
  targetRoot: string,
) => {
  const files = await collectShellFiles(
    templateRoot,
    await readProjectConfig(templateRoot),
    await readProjectConfig(targetRoot),
  );

  await writeShellFiles(targetRoot, files);

  return files;
};
