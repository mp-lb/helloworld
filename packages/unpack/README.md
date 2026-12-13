# Unpack a project

Use Git, Node and pnpm. Start with a new directory or an empty Git checkout. Edit a copy of [the example inputs](acme-desk.json) outside the target.
If using mise, review and trust mise.toml in both the source and target before running pnpm there.

```sh
source_dir=$(mktemp -d)
git clone --depth 1 https://github.com/mp-lb/helloworld.git "$source_dir"
pnpm --dir "$source_dir" --filter ./packages/unpack install --frozen-lockfile
pnpm --dir "$source_dir" --filter ./packages/unpack run unpack "$PWD/acme-desk" "$PWD/inputs.json"
cd acme-desk
pnpm install
pnpm modules:map
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

In an installed checkout use `zap task unpack -- /absolute/target /absolute/inputs.json`. The command clones the source checkout's committed HEAD into a temporary sibling, discards its Git metadata, strips examples and reference-only files, then installs the result. It preserves an existing empty checkout's origin or adds the requested GitHub origin. It never commits, pushes or creates a GitHub repository.

## Choosing pieces

- Supply a one-line `description` and `githubRepository` (owner/repo). Set `name`, `slug` and `packagePrefix` for display and npm names. See [the schema](src/projectConfigSchema.ts) for defaults and reserved names.
- Omitted lists give one backend, one Vite client and no libraries. Use empty lists to omit pieces. Give every app and library a unique slug. Packages use `@scope/project-piece`, shortened to `@scope/project` for a matching slug.
- List several distinct backend slugs to share core, server and tRPC. React clients use the first API. Each client selects `react-vite`, `react-nextjs` or `react-fumadocs`. Docs sites share `docs/public/`.
- Library slugs named `cli` or ending in `-cli` include an executable. Replace the empty entry points before publishing.
- React apps include shadcn/ui. Apply custom themes or remove shadcn manually. The setup skill handles these choices and technology extensions after unpacking. Run `zap task context-build` with mdcompile and Forum installed to compile agent instructions.

## Maintaining the flat-pack

Keep defaults in the running apps, packages and Zap services. Unpack copies each selected directory from the clone before renaming it, so a slug can also be another template's name. Keep reference-only files out of the result in [unpack.ts](src/unpack.ts). CI runs the same command against the checked-out commit.
