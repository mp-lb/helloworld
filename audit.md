# Audit this FSS Stack project

To audit how this repository aligns with FSS Stack, use the `fssstack-audit` skill. If it isn't installed, fetch it with:

```sh
fm skills read fssstack-audit --store mp-lb/stackforge --folder /
```

The audit recreates this project from scratch with the same inputs, compares every file outside the source folders, and lists the differences in `tmp/fssstack-audit.md` (ignored, never committed). It doesn't apply fixes; fixing is a separate step.
