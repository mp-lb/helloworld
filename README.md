# HelloWorld

The working [FSS Stack](https://hyperdoc.forumlabs.net/@/mp-lb/fssstack) flat-pack. [Unpack a new project](packages/unpack/README.md) or run the reference workspace here.

Use the Node and pnpm versions pinned in `.node-version` and `package.json`. Run `pnpm install --frozen-lockfile`, then `zap up` and `zap status` for local URLs. Both shadcn/ui clients (Vite and Next.js) check the tRPC connection. The [docs app](docs/README.md) serves the public guides at `/docs`.

CI checks this workspace and fresh projects with `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`.
