# Shell generator

Generates the FSS Stack setup shell from HelloWorld. The `fssstack-setup` skill
(in the `mp-lb/stackforge` Forum store) runs it, so new projects start from a
copy of a project that is known to install, typecheck, lint, test and build.

## Usage

From a folder that holds the new project's `fssstack.yaml`:

```bash
helloworld=$(mktemp -d)
git clone --depth 1 --quiet https://github.com/mp-lb/helloworld.git "$helloworld"
pnpm --dir "$helloworld" install --frozen-lockfile --filter @mp-lb/helloworld-shell-generator
pnpm --dir "$helloworld" --filter @mp-lb/helloworld-shell-generator generate "$PWD"
rm -rf "$helloworld"
```

Inside a HelloWorld checkout, `zap task shell -- <folder>` does the same. The
generator refuses to overwrite existing files.

## What it copies

The generator reads both `fssstack.yaml` files and copies only the shell:

| HelloWorld | Shell |
| --- | --- |
| Root config, `README.md`, `docs/`, `etc/`, `packages/scripts` | Copied |
| `packages/core`, `packages/server`, `packages/trpc` | Copied when the project has a backend |
| `apps/backend` | Copied once per backend, as `apps/<slug>` |
| `packages/lib` | Copied once per library, as `packages/<slug>` |
| `packages/cli` | Used instead of `packages/lib` for libraries named `cli` or `*-cli` |
| `zap.yaml`, root `package.json` | One service and port per backend; `dev` runs the first backend |
| `context/index.md` | The Frontend UI block stays only for React frontends that use shadcn/ui (`shadcnPreset` is not `null`) |
| `context/project.md` | Written fresh from the project's name and description |
| `etc/tsconfig.react-vite-*.json` | Copied only for Vite frontends |

Setup creates everything else itself: frontends (with their scaffolders),
`.env.local`, the lockfile, `module-map.json` and the compiled `AGENTS.md` and
`CLAUDE.md`. HelloWorld-only files (`fssstack.yaml`, `.github/`, `.simplkode/`,
this package and the `shell` Zap task) are never copied.

In every copied file, HelloWorld's identifiers become the project's: package
names (`@mp-lb/helloworld-backend` → `<scope>/<slug>-<backend>`, collapsing when
the slugs match), the backend port variable (`BACKEND_PORT` → `<BACKEND>_PORT`),
the project slug and the display name. Text between
`<!-- helloworld-only:start -->` and `<!-- helloworld-only:end -->` is removed.

## Keeping HelloWorld generic

Anything in HelloWorld can end up in every new project, so keep it a minimal,
faithful FSS Stack project. Avoid the words "hello world" in shared code; the
tests fail if any HelloWorld identifier survives generation. CI generates a
shell from [`fixtures/fssstack.yaml`](fixtures/fssstack.yaml) and checks that it
installs, lints, typechecks, tests and builds.
