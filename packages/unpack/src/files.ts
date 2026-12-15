import { readFileSync, writeFileSync, rmSync, readdirSync } from "node:fs";
import { isUtf8 } from "node:buffer";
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
    const bytes = readFileSync(path);
    if (bytes.includes(0) || !isUtf8(bytes)) continue;
    const text = bytes.toString("utf8");
    const updated = text.replace(pattern, substitute);
    if (text !== updated) writeFileSync(path, updated);
  }
};
