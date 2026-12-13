import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

test("workspace package names are unique and workspace dependencies resolve", () => {
  const files = ["package.json"];

  for (const dir of ["apps", "packages"]) {
    if (!existsSync("../../" + dir)) continue;

    for (const name of readdirSync("../../" + dir)) {
      const file = dir + "/" + name + "/package.json";
      if (existsSync("../../" + file)) files.push(file);
    }
  }

  const manifests = files.map((file) =>
    JSON.parse(readFileSync("../../" + file, "utf8")),
  );

  const names = new Set(manifests.map((pkg) => pkg.name));
  assert.equal(names.size, manifests.length);

  for (const pkg of manifests) {
    const dependencies = { ...pkg.dependencies, ...pkg.devDependencies };

    for (const [name, version] of Object.entries(dependencies)) {
      if (version === "workspace:*") assert.ok(names.has(name), name);
    }
  }
});
