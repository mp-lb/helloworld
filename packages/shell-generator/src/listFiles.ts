import { readdir } from "node:fs/promises";
import { join, relative } from "node:path";

const ignoredNames = new Set(["node_modules", "dist", "coverage", ".zap"]);

const isIgnored = (name: string) =>
  ignoredNames.has(name) || name.endsWith(".tsbuildinfo");

/** Source files under `directory`, relative to `root`, without build output. */
export const listFiles = async (
  root: string,
  directory: string,
): Promise<string[]> => {
  const entries = await readdir(join(root, directory), { withFileTypes: true });

  const nested = await Promise.all(
    entries
      .filter((entry) => !isIgnored(entry.name))
      .map((entry) => {
        const path = relative(root, join(root, directory, entry.name));

        return entry.isDirectory() ? listFiles(root, path) : [path];
      }),
  );

  return nested.flat().sort();
};
