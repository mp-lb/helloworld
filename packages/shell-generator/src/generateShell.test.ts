import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { parse } from "yaml";
import { generateShell } from "./generateShell";
import { projectConfigSchema } from "./projectConfigSchema";
import { templateConfig } from "./templateConfig";

const templateRoot = resolve(import.meta.dirname, "../../..");

const fixture = projectConfigSchema.parse(
  JSON.parse(
    await readFile(
      resolve(import.meta.dirname, "../fixtures/acme-desk.json"),
      "utf8",
    ),
  ),
);

const targets: string[] = [];

const createTarget = async () => {
  const target = await mkdtemp(join(tmpdir(), "fssstack-shell-"));

  targets.push(target);

  return target;
};

const readJson = async (path: string) =>
  JSON.parse(await readFile(path, "utf8")) as Record<string, unknown>;

afterEach(async () => {
  await Promise.all(
    targets.splice(0).map((target) => rm(target, { recursive: true })),
  );
});

describe("templateConfig", () => {
  it("matches HelloWorld itself", async () => {
    const root = await readJson(join(templateRoot, "package.json"));

    expect(root.name).toBe(
      `${templateConfig.packagePrefix}/${templateConfig.slug}`,
    );

    for (const backend of templateConfig.backendServices) {
      expect(
        await readJson(join(templateRoot, "apps", backend, "package.json")),
      ).toMatchObject({ name: `@mp-lb/helloworld-${backend}` });
    }

    for (const library of templateConfig.libraryPackages) {
      expect(
        await readJson(join(templateRoot, "packages", library, "package.json")),
      ).toMatchObject({ name: `@mp-lb/helloworld-${library}` });
    }
  });
});

describe("generateShell", () => {
  it("renames every HelloWorld identifier", async () => {
    const target = await createTarget();
    const files = await generateShell(templateRoot, target, fixture);

    for (const file of files) {
      expect(file.content, file.path).not.toMatch(/hello-?world|🦄/i);
      expect(file.content, file.path).not.toContain("helloworld-only");
    }
  });

  it("creates the requested backends and libraries", async () => {
    const target = await createTarget();
    const files = await generateShell(templateRoot, target, fixture);
    const paths = files.map((file) => file.path);

    expect(await readJson(join(target, "apps/api/package.json"))).toMatchObject(
      {
        name: "@acme/acme-desk-api",
      },
    );

    expect(
      await readFile(join(target, "apps/worker/src/readConfig.ts"), "utf8"),
    ).toContain("source.WORKER_PORT");

    expect(
      await readJson(join(target, "packages/sdk/package.json")),
    ).toMatchObject({ name: "@acme/acme-desk-sdk" });

    expect(
      await readJson(join(target, "packages/desk-cli/package.json")),
    ).toMatchObject({
      name: "@acme/acme-desk-desk-cli",
      bin: { "acme-desk": "./dist/index.js" },
    });

    expect(paths).toContain("packages/trpc/package.json");
    expect(paths).toContain("etc/tsconfig.react-vite-app.json");
    expect(paths.some((path) => /^apps\/(frontend|backend)\//.test(path))).toBe(
      false,
    );

    expect(paths.some((path) => path.includes("shell-generator"))).toBe(false);
  });

  it("wires zap services and ports for each backend only", async () => {
    const target = await createTarget();

    await generateShell(templateRoot, target, fixture);

    const zap = parse(await readFile(join(target, "zap.yaml"), "utf8")) as {
      project: string;
      homepage: string;
      ports: string[];
      native: Record<string, { cmd: string }>;
      tasks: Record<string, unknown>;
    };

    expect(zap.project).toBe("acme-desk");
    expect(zap.homepage).toBe("http://localhost:${API_PORT}/health");
    expect(zap.ports).toEqual(["API_PORT", "WORKER_PORT"]);
    expect(Object.keys(zap.native)).toEqual(["api", "worker"]);
    expect(zap.native.worker?.cmd).toBe(
      "pnpm --filter @acme/acme-desk-worker dev",
    );

    expect(zap.tasks).not.toHaveProperty("shell");
    expect(await readJson(join(target, "package.json"))).toMatchObject({
      name: "@acme/acme-desk",
      scripts: { dev: "pnpm --filter @acme/acme-desk-api dev" },
    });
  });

  it("leaves out backend packages and frontend config when unused", async () => {
    const target = await createTarget();

    const paths = (
      await generateShell(
        templateRoot,
        target,
        projectConfigSchema.parse({
          name: "Tiny",
          slug: "tiny",
          description: "A library.",
          backendServices: [],
          frontendClients: [],
          libraryPackages: ["tiny"],
        }),
      )
    ).map((file) => file.path);

    const zap = parse(
      await readFile(join(target, "zap.yaml"), "utf8"),
    ) as object;

    expect(
      paths.some((path) => /^packages\/(core|server|trpc)\//.test(path)),
    ).toBe(false);

    expect(paths.some((path) => path.includes("react-vite"))).toBe(false);
    expect(
      await readJson(join(target, "packages/tiny/package.json")),
    ).toMatchObject({ name: "@fssstack/tiny" });

    expect(zap).not.toHaveProperty("native");
    expect(zap).not.toHaveProperty("homepage");
    expect(
      await readFile(join(target, "context/index.md"), "utf8"),
    ).not.toContain("Frontend UI");
  });

  it("keeps the Frontend UI context for shadcn/ui frontends", async () => {
    const target = await createTarget();

    await generateShell(templateRoot, target, fixture);

    expect(await readFile(join(target, "context/index.md"), "utf8")).toContain(
      "Frontend UI",
    );
  });

  it("leaves out the Frontend UI context without shadcn/ui", async () => {
    const target = await createTarget();

    await generateShell(
      templateRoot,
      target,
      projectConfigSchema.parse({
        name: "Tiny",
        slug: "tiny",
        description: "A landing page.",
        shadcnPreset: null,
        backendServices: [],
        frontendClients: [{ slug: "web", type: "react-vite" }],
      }),
    );

    expect(
      await readFile(join(target, "context/index.md"), "utf8"),
    ).not.toContain("Frontend UI");
  });

  it("refuses to overwrite existing files", async () => {
    const target = await createTarget();

    await writeFile(join(target, "README.md"), "mine\n");

    await expect(generateShell(templateRoot, target, fixture)).rejects.toThrow(
      /refusing to overwrite/,
    );

    expect(await readFile(join(target, "README.md"), "utf8")).toBe("mine\n");
  });
});
