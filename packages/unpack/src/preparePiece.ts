import { cpSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ProjectConfig } from "./projectConfigSchema";
import type { Piece } from "./pieces";
import { json, read, remove, replace } from "./files";

export const preparePiece = (
  root: string,
  folder: "apps" | "packages",
  piece: Piece,
  project: ProjectConfig,
) => {
  const { slug, template, templatePort, port } = piece;
  const dest = join(root, folder, slug);
  cpSync(join(root, "templates", template), dest, { recursive: true });
  const file = join(dest, "package.json");
  const pkg = JSON.parse(read(file));

  if (folder === "packages") {
    remove(dest + "/src/index.test.ts");
    delete pkg.scripts.test;
    const cli = template === "cli";
    writeFileSync(
      dest + "/src/index.ts",
      (cli ? "#!/usr/bin/env node\n" : "") + "export {};\n",
    );

    writeFileSync(dest + "/README.md", "# " + pkg.name + "\n");
    if (cli)
      pkg.bin = { [slug === "cli" ? project.slug : slug]: "./dist/index.js" };
  }

  if (
    !project.backendServices.length &&
    (template === "frontend" || template === "next")
  ) {
    remove(dest + "/src/api", dest + "/src/config", dest + "/src/health");
    for (const dep of [
      project.packagePrefix + "/" + project.slug + "-trpc",
      "@trpc/client",
      "superjson",
    ])
      delete pkg.dependencies[dep];

    const page =
      dest + (template === "next" ? "/src/app/page.tsx" : "/src/App.tsx");

    writeFileSync(page, read(page).replace(/^.*BackendStatus.*\n/gm, ""));
  }

  json(file, pkg);
  const old = pkg.name;
  replace(dest, new RegExp(old + "|" + templatePort, "g"), (s) =>
    s === old ? piece.name : port,
  );
};
