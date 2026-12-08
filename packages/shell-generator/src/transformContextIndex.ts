import { hasShadcnFrontend } from "./hasShadcnFrontend";
import type { ProjectConfig } from "./projectConfigSchema";
import type { Replacement } from "./Replacement";
import { replaceText } from "./replaceText";

const frontendUiBlock = /\n\[Frontend UI\]\([^)]*\)\n/;

/** Keeps the shared Frontend UI context only for shadcn frontends. */
export const transformContextIndex = (
  text: string,
  target: ProjectConfig,
  replacements: Replacement[],
) =>
  replaceText(
    hasShadcnFrontend(target) ? text : text.replace(frontendUiBlock, ""),
    replacements,
  );
