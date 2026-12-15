import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { parse } from "yaml";
import { read, remove } from "./files";
import { unpack } from "./unpack";

const input = {
  githubRepository: "acme/desk",
  description: "A help desk",
  slug: "desk",
  packagePrefix: "@acme",
};

const temp = (t: TestContext) => {
  const dir = mkdtempSync(join(tmpdir(), "unpack-"));
  t.after(() => remove(dir));
  return dir;
};

const git = (cwd: string, ...args: string[]) =>
  execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

test("duplicates pieces independently and leaves a fresh repository", (t) => {
  const dir = temp(t);
  unpack(dir, {
    ...input,
    backendServices: ["api", "jobs", "other-api"],
    libraryPackages: ["desk", "utils", "cli", "other-cli"],
  });

  const config = parse(read(dir + "/zap.yaml"));
  assert.deepEqual(config.ports, [
    "API_PORT",
    "JOBS_PORT",
    "OTHER_API_PORT",
    "FRONTEND_PORT",
  ]);

  assert.match(
    read(dir + "/apps/other-api/src/readConfig.ts"),
    /source.OTHER_API_PORT/,
  );

  assert.match(read(dir + "/.env.local"), /\$\{API_PORT\}/);
  assert.equal(
    JSON.parse(read(dir + "/packages/desk/package.json")).name,
    "@acme/desk",
  );

  assert.equal(
    JSON.parse(read(dir + "/packages/other-cli/package.json")).bin["other-cli"],
    "./dist/index.js",
  );

  assert.equal(
    git(dir, "config", "--local", "remote.origin.url"),
    "https://github.com/acme/desk.git",
  );

  assert.equal(git(dir, "rev-list", "--all"), "");
  assert.equal(existsSync(dir + "/packages/unpack"), false);
  assert.equal(existsSync(dir + "/docs/public"), false);
});

test("preserves an empty checkout and removes services in library-only projects", (t) => {
  const dir = temp(t);
  git(dir, "init", "-q");
  git(dir, "remote", "add", "origin", "local");
  unpack(dir, {
    ...input,
    backendServices: [],
    frontendClients: [],
    libraryPackages: ["lib"],
  });

  assert.equal(git(dir, "config", "--local", "remote.origin.url"), "local");
  assert.deepEqual(readdirSync(dir + "/packages").sort(), ["lib", "scripts"]);
  assert.equal(read(dir + "/AGENTS.md"), read(dir + "/CLAUDE.md"));
  assert.ok(read(dir + "/AGENTS.md").includes(input.description));
  assert.ok(!existsSync(dir + "/context"));

  assert.equal(parse(read(dir + "/zap.yaml")).native, undefined);
  assert.doesNotMatch(read(dir + "/packages/lib/src/index.ts"), /slugify/);
});

test("rejects invalid names and refuses to overwrite files or history", (t) => {
  const dir = temp(t);

  for (const slug of ["../escape", "trpc", "frontend", "scripts", "dist"]) {
    assert.throws(() => unpack(dir, { ...input, backendServices: [slug] }));
  }

  assert.deepEqual(readdirSync(dir), []);
  writeFileSync(dir + "/keep", "keep");
  assert.throws(() => unpack(dir, input), /empty/);
  assert.equal(read(dir + "/keep"), "keep");
  remove(dir + "/keep");
  git(dir, "init", "-q");
  git(
    dir,
    "-c",
    "user.name=Test",
    "-c",
    "user.email=test@example.org",
    "commit",
    "--allow-empty",
    "-qm",
    "initial",
  );

  assert.throws(() => unpack(dir, input), /commits/);
});
