import { resolve } from "node:path";
import { generateShell } from "./generateShell";

const templateRoot = resolve(import.meta.dirname, "../../..");
const [target] = process.argv.slice(2);
// pnpm runs scripts from the package folder; resolve from where it was called.
const callerRoot = process.env.INIT_CWD ?? process.cwd();

if (target === undefined) {
  console.error("Usage: pnpm generate <target-directory>");
  process.exitCode = 1;
} else {
  const files = await generateShell(templateRoot, resolve(callerRoot, target));

  console.log(
    `Generated ${files.length} shell files in ${resolve(callerRoot, target)}.`,
  );
}
