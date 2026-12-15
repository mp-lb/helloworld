import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  statSync,
  mkdirSync,
  readFileSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { parse } from "yaml";
import { read, remove } from "./files";
import { renameProject } from "./renameProject";
import { projectConfigSchema } from "./projectConfigSchema";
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

test("renames template paths, references and labels without modifying binary data", (t) => {
  const root = temp(t);
  mkdirSync(join(root, "hello-world"));
  writeFileSync(
    join(root, "hello-world/helloworld.txt"),
    "HelloWorld Hello World helloworld hello-world HELLO_WORLD @mp-lb/helloworld-core mp-lb/helloworld",
  );

  const bytes = Buffer.from([255, ...Buffer.from("helloworld")]);
  writeFileSync(join(root, "helloworld.bin"), bytes);
  renameProject(
    root,
    projectConfigSchema.parse({ ...input, name: "Acme Desk" }),
  );

  assert.equal(
    read(join(root, "desk/desk.txt")),
    "Acme Desk Acme Desk desk desk DESK @acme/desk-core acme/desk",
  );

  assert.deepEqual(readFileSync(join(root, "desk.bin")), bytes);
  writeFileSync(join(root, "helloworld.bin"), "collision");
  assert.throws(
    () => renameProject(root, projectConfigSchema.parse(input)),
    /collision/,
  );

  assert.deepEqual(readFileSync(join(root, "desk.bin")), bytes);
});

test("preserves user-supplied names and descriptions containing template words", (t) => {
  const root = temp(t);

  const project = {
    ...input,
    name: "HelloWorld Studio",
    slug: "helloworld-studio",
    description: "A HelloWorld project for helloworld users.",
    githubRepository: "acme/helloworld-studio",
    libraryPackages: ["cli"],
  };

  unpack(root, project);
  const pkg = JSON.parse(read(join(root, "package.json")));
  assert.equal(pkg.description, project.description);
  assert.equal(pkg.name, "@acme/helloworld-studio");
  assert.equal(pkg.repository, "github:" + project.githubRepository);
  assert.equal(
    read(join(root, "README.md")),
    "# " + project.name + "\n\n" + project.description + "\n",
  );

  assert.equal(
    JSON.parse(read(join(root, "packages/cli/package.json"))).name,
    "@acme/helloworld-studio-cli",
  );
});

test("the same revision and inputs produce identical clean workspaces", (t) => {
  const config = JSON.parse(
    read(join(import.meta.dirname, "../acme-desk.json")),
  );

  const generate = () => {
    const dir = temp(t);
    unpack(dir, config);

    const files = readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((path) => path.split("/")[0] !== ".git")
      .sort();

    for (const path of files) {
      assert.doesNotMatch(
        path,
        /hello[-_ ]?world|^(packages\/unpack|templates|\.github|\.simplkode|docs\/internals)(\/|$)/i,
      );
    }

    assert.ok(!parse(read(join(dir, "zap.yaml"))).tasks.unpack);
    return files.flatMap((path) => {
      const file = join(dir, path);
      if (!statSync(file).isFile()) return [];
      const bytes = readFileSync(file);
      assert.doesNotMatch(bytes.toString(), /hello[-_ ]?world|slugify/i, path);
      return [[path, bytes]];
    });
  };

  assert.deepEqual(generate(), generate());
});
