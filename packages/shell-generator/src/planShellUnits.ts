import type { ProjectConfig } from "./projectConfigSchema";
import type { Replacement } from "./Replacement";
import { resolveLibraryTemplate } from "./resolveLibraryTemplate";
import type { ShellUnit } from "./ShellUnit";
import { toPackageName } from "./toPackageName";
import { toPortVariable } from "./toPortVariable";

const rootFiles = [
  ".dockerignore",
  ".gitignore",
  ".node-version",
  "README.md",
  "audit.md",
  "eslint.config.js",
  "mise.toml",
  "pnpm-workspace.yaml",
];

/** Files generated rather than copied; see `collectShellFiles`. */
const generatedContextFiles = new Set([
  "context/index.md",
  "context/project.md",
]);

const backendPackages = ["core", "server", "trpc"];

const copy = (from: string, replacements: Replacement[]): ShellUnit => ({
  from,
  to: from,
  replacements,
});

/**
 * Everything the shell copies from HelloWorld. Frontends are left out: setup
 * creates them with their scaffolders.
 */
export const planShellUnits = (
  template: ProjectConfig,
  target: ProjectConfig,
  replacements: Replacement[],
): ShellUnit[] => {
  const templateBackend = template.backendServices[0] ?? "backend";

  const viteFrontend = target.frontendClients.some(
    (frontend) => frontend.type === "react-vite",
  );

  return [
    ...rootFiles.map((file) => copy(file, replacements)),
    copy("docs", replacements),
    {
      ...copy("context", replacements),
      include: (path) => !generatedContextFiles.has(path),
    },
    {
      ...copy("etc", replacements),
      include: (path) => viteFrontend || !path.includes("react-vite"),
    },
    copy("packages/scripts", replacements),
    ...(target.backendServices.length > 0
      ? backendPackages.map((name) => copy(`packages/${name}`, replacements))
      : []),
    ...target.backendServices.map((slug) => ({
      from: `apps/${templateBackend}`,
      to: `apps/${slug}`,
      replacements: [
        [toPackageName(template, templateBackend), toPackageName(target, slug)],
        [toPortVariable(templateBackend), toPortVariable(slug)],
        ...replacements,
      ] satisfies Replacement[],
    })),
    ...target.libraryPackages.map((slug) => {
      const templateLibrary = resolveLibraryTemplate(slug);

      return {
        from: `packages/${templateLibrary}`,
        to: `packages/${slug}`,
        replacements: [
          [
            toPackageName(template, templateLibrary),
            toPackageName(target, slug),
          ],
          ...replacements,
        ] satisfies Replacement[],
      };
    }),
  ];
};
