import { resolve } from "node:path";
import { generateShell } from "./generateShell";
import { projectConfigSchema } from "./projectConfigSchema";

const templateRoot = resolve(import.meta.dirname, "../../..");
const [target, inputs] = process.argv.slice(2);
// pnpm runs scripts from the package folder; resolve from where it was called.
const callerRoot = process.env.INIT_CWD ?? process.cwd();

if (target === undefined || inputs === undefined) {
  console.error("Usage: pnpm generate <target-directory> '<inputs-json>'");
  process.exitCode = 1;
} else {
  const files = await generateShell(
    templateRoot,
    resolve(callerRoot, target),
    projectConfigSchema.parse(JSON.parse(inputs)),
  );

  console.log(
    `Generated ${files.length} shell files in ${resolve(callerRoot, target)}.`,
  );
}
