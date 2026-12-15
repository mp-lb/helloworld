## Project

HelloWorld is the working reference for new FSS Stack projects. The Vite and Next.js clients use the tRPC backend. The Fumadocs app publishes only `docs/public`. Shared tooling lives in `etc/`.

Keep each app and package ready to use. The [unpack script](packages/unpack/README.md) starts from a clean clone of HEAD. Update its tests and CI fixtures when changing the pieces.

## Public documentation

Only `docs/public/` ships on the docs site. Keep internal notes under `docs/internals/`. Run the docs app's build and check the prerendered pages under `build/client/docs/`. When publishing a library or CLI, generate its reference from types or the command tree, commit it and check freshness in CI.

Edit `AGENTS.md` and run `cp AGENTS.md CLAUDE.md`. Commit both files together.
