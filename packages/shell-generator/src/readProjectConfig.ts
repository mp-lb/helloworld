import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parse } from "yaml";
import { projectConfigSchema } from "./projectConfigSchema";

export const readProjectConfig = async (root: string) =>
  projectConfigSchema.parse(
    parse(await readFile(join(root, "fssstack.yaml"), "utf8")),
  );
