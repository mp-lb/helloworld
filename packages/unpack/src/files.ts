import { readFileSync, writeFileSync, rmSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const remove = (...paths: string[]) => {
  for (const path of paths) rmSync(path, { recursive: true, force: true });
};

export const read = (path: string) => readFileSync(path, "utf8");
export const json = (path: string, value: unknown) =>
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n");

export const replace = (
  dir: string,
  pattern: RegExp,
  substitute: (match: string) => string,
) => {
  for (const file of readdirSync(dir, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!file.isFile()) continue;
    const path = join(file.parentPath, file.name);
    const text = read(path);
    if (text.includes("\0")) continue;
    const updated = text.replace(pattern, substitute);
    if (text !== updated) writeFileSync(path, updated);
  }
};
