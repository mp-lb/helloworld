import type { ProjectConfig } from "./projectConfigSchema";

const frontends = {
  "react-vite": "frontend",
  "react-nextjs": "next",
  "react-fumadocs": "docs",
} as const;

const port = (slug: string) =>
  slug.toUpperCase().replaceAll("-", "_") + "_PORT";

export const pieces = (p: ProjectConfig) => {
  const base = p.packagePrefix + "/" + p.slug;

  const piece = (template: string, slug: string) => ({
    template,
    slug,
    name: slug === p.slug ? base : base + "-" + slug,
    port: port(slug),
    templatePort: port(template),
  });

  const apps = [
    ...p.backendServices.map((s) => piece("backend", s)),
    ...p.frontendClients.map((f) => piece(frontends[f.type], f.slug)),
  ];

  const libraries = p.libraryPackages.map((s) =>
    piece(/(^|-)cli$/.test(s) ? "cli" : "lib", s),
  );

  return { base, apps, libraries };
};

export type Piece = ReturnType<typeof pieces>["apps"][number];
