import { writeFileSync } from "node:fs";
import { parse, stringify } from "yaml";
import type { ProjectConfig } from "./projectConfigSchema";
import { pieces } from "./pieces";
import { json, read, remove } from "./files";

export const configure = (root: string, p: ProjectConfig) => {
  const { base, apps, libraries } = pieces(p);
  const zap = parse(read(root + "/zap.yaml"));
  const pkg = JSON.parse(read(root + "/package.json"));
  pkg.name =
    [...apps, ...libraries].some((a) => a.name === base) ||
    ["scripts", "core", "trpc", "server"].includes(p.slug)
      ? p.slug + "-workspace"
      : base;

  pkg.description = p.description;
  pkg.repository = "github:" + p.githubRepository;
  zap.project = p.slug;
  delete zap.tasks.unpack;
  const services = zap.native;
  zap.native = {};
  zap.ports = apps.map((a) => a.port);

  for (const a of apps) {
    const service = services[a.template];
    zap.native[a.slug] = {
      ...service,
      cmd: service.cmd
        .replace("@mp-lb/helloworld-" + a.template, a.name)
        .replaceAll(a.templatePort, a.port),
    };
  }

  const url = (a: { port: string }) => "http://localhost:${" + a.port + "}";

  const web = apps.filter(
    (a) => a.template === "frontend" || a.template === "next",
  );

  const home = web[0] ?? apps.find((a) => a.template === "docs") ?? apps[0];

  if (home) {
    zap.homepage =
      url(home) +
      (home.template === "backend"
        ? "/health"
        : home.template === "docs"
          ? "/docs"
          : "");

    pkg.scripts.dev = "pnpm --filter " + apps[0].name + " dev";
  } else {
    delete zap.homepage;
    delete zap.native;
    delete zap.ports;
    delete pkg.scripts.dev;
  }

  const env = [];

  if (web.length && p.backendServices.length) {
    env.push("FRONTEND_URLS=" + web.map(url).join(","));
    if (web.some((a) => a.template === "frontend"))
      env.push("VITE_API_URL=" + url(apps[0]));
    if (web.some((a) => a.template === "next"))
      env.push("NEXT_PUBLIC_API_URL=" + url(apps[0]));
  }

  writeFileSync(root + "/.env.local", env.length ? env.join("\n") + "\n" : "");
  writeFileSync(root + "/zap.yaml", stringify(zap, { lineWidth: 0 }));
  json(root + "/package.json", pkg);
  const index = root + "/context/index.md";
  if (!web.length)
    writeFileSync(index, read(index).replace(/^\[Frontend UI\].*\n/m, ""));

  if (!apps.some((a) => a.template === "docs")) {
    remove(root + "/docs/public", root + "/context/docs-website.md");
    writeFileSync(index, read(index).replace("@docs-website.md\n", ""));
  }
};
