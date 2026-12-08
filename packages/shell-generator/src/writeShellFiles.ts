import { access, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { ShellFile } from "./ShellFile";

const exists = (path: string) =>
  access(path).then(
    () => true,
    () => false,
  );

/** Writes every file, refusing to overwrite anything already in the target. */
export const writeShellFiles = async (
  targetRoot: string,
  files: ShellFile[],
) => {
  const paths = files.map((file) => join(targetRoot, file.path));

  const conflicts = (
    await Promise.all(
      paths.map(async (path) => ((await exists(path)) ? path : [])),
    )
  ).flat();

  if (conflicts.length > 0) {
    throw new Error(`refusing to overwrite:\n${conflicts.join("\n")}`);
  }

  for (const [index, file] of files.entries()) {
    const path = paths[index] ?? join(targetRoot, file.path);

    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, file.content, { flag: "wx" });
  }
};
