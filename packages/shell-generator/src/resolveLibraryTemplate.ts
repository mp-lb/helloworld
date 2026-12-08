import { templateLibraries } from "./templateLibraries";

/** A library named `cli` or `*-cli` starts from the CLI template. */
export const resolveLibraryTemplate = (slug: string) =>
  slug === "cli" || slug.endsWith("-cli")
    ? templateLibraries.cli
    : templateLibraries.library;
