import { existsSync, readdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import { replace } from "./files";
import type { ProjectConfig } from "./projectConfigSchema";

// Rename template paths before inserting any caller-provided file or folder names.
const renamePaths = (dir: string, slug: string) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) renamePaths(path, slug);
    const name = entry.name.replace(/hello[-_ ]?world/gi, slug);
    if (name === entry.name) continue;
    const target = join(dir, name);
    if (existsSync(target))
      throw new Error("Template path collision: " + target);
    renameSync(path, target);
  }
};

export const renameProject = (root: string, p: ProjectConfig) => {
  renamePaths(root, p.slug);

  const names: Record<string, string> = {
    "@mp-lb/helloworld": p.packagePrefix + "/" + p.slug,
    "mp-lb/helloworld": p.githubRepository,
    HelloWorld: p.name,
    "Hello World": p.name,
    HELLO_WORLD: p.slug.toUpperCase().replaceAll("-", "_"),
    HELLOWORLD: p.slug.toUpperCase().replaceAll("-", "_"),
    hello_world: p.slug.replaceAll("-", "_"),
  };

  replace(
    root,
    /@mp-lb\/helloworld|mp-lb\/helloworld|hello[-_ ]?world/gi,
    (token) => names[token] ?? p.slug,
  );
};
