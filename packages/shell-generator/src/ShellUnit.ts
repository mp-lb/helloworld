import type { Replacement } from "./Replacement";

/** A file or folder copied from HelloWorld into the shell. */
export type ShellUnit = {
  from: string;
  to: string;
  replacements: Replacement[];
  include?: (path: string) => boolean;
};
