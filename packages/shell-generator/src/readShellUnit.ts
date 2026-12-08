import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { listFiles } from "./listFiles";
import { replaceText } from "./replaceText";
import type { ShellFile } from "./ShellFile";
import type { ShellUnit } from "./ShellUnit";

const listUnitFiles = async (templateRoot: string, unit: ShellUnit) =>
  (await stat(join(templateRoot, unit.from))).isDirectory()
    ? listFiles(templateRoot, unit.from)
    : [unit.from];

export const readShellUnit = async (
  templateRoot: string,
  unit: ShellUnit,
): Promise<ShellFile[]> => {
  const paths = (await listUnitFiles(templateRoot, unit)).filter(
    (path) => unit.include?.(path) ?? true,
  );

  return Promise.all(
    paths.map(async (path) => ({
      path: unit.to + path.slice(unit.from.length),
      content: replaceText(
        await readFile(join(templateRoot, path), "utf8"),
        unit.replacements,
      ),
    })),
  );
};
