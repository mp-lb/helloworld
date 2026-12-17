import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { configure } from "./configure";
import { remove } from "./files";
import { renameProject } from "./renameProject";
import { pieces } from "./pieces";
import { preparePiece } from "./preparePiece";
import { projectConfigSchema } from "./projectConfigSchema";

const source = resolve(import.meta.dirname, "../../..");

const git = (cwd: string, ...args: string[]) =>
  execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

export const unpack = (target: string, input: unknown) => {
  const p = projectConfigSchema.parse(input);
  const { apps, libraries } = pieces(p);
  const existing = existsSync(join(target, ".git"));
  if (existsSync(target) && readdirSync(target).some((name) => name !== ".git"))
    throw new Error("Target must be empty");
  if (
    existing &&
    (git(target, "rev-list", "--all", "--max-count=1") ||
      git(target, "ls-files"))
  )
    throw new Error(
      "Target Git repository must have no commits or tracked files",
    );
  mkdirSync(dirname(target), { recursive: true });
  const root = mkdtempSync(join(dirname(target), ".unpack-"));

  try {
    git(source, "clone", "--quiet", "--no-local", "--depth=1", source, root);
    remove(
      ...[
        ".git",
        ".github",
        ".simplkode",
        "pnpm-lock.yaml",
        "module-map.json",
        "AGENTS.md",
        "CLAUDE.md",
        "docs/internals",
        "packages/unpack",
      ].map((path) => join(root, path)),
    );

    renameProject(root, p);
    renameSync(root + "/apps", root + "/templates");
    for (const lib of ["lib", "cli"])
      renameSync(root + "/packages/" + lib, root + "/templates/" + lib);
    const backend = p.backendServices.length > 0;
    if (!backend)
      remove(...["core", "server", "trpc"].map((s) => root + "/packages/" + s));
    for (const app of apps) preparePiece(root, "apps", app, p);
    for (const lib of libraries) preparePiece(root, "packages", lib, p);
    remove(root + "/templates");
    const summary = "# " + p.name + "\n\n" + p.description + "\n";
    for (const path of ["README.md", "docs/README.md", "AGENTS.md"])
      writeFileSync(join(root, path), summary);
    writeFileSync(join(root, "CLAUDE.md"), "@AGENTS.md\n");
    configure(root, p);

    mkdirSync(target, { recursive: true });
    if (!existing) git(target, "init", "-q", "-b", "main");
    if (!git(target, "remote").split("\n").includes("origin"))
      git(
        target,
        "remote",
        "add",
        "origin",
        "https://github.com/" + p.githubRepository + ".git",
      );
    for (const entry of readdirSync(root))
      renameSync(join(root, entry), join(target, entry));
  } finally {
    remove(root);
  }
};
