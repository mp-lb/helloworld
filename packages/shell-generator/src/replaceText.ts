import type { Replacement } from "./Replacement";

const templateOnlyBlock =
  /[^\S\n]*<!-- helloworld-only:start -->[\s\S]*?<!-- helloworld-only:end -->\n*/g;

/**
 * Removes HelloWorld-only blocks, then applies literal replacements in order.
 */
export const replaceText = (text: string, replacements: Replacement[]) =>
  replacements.reduce(
    (result, [from, to]) => result.replaceAll(from, to),
    text.replace(templateOnlyBlock, ""),
  );
