import { read } from "./files";
import { unpack } from "./unpack";
import { isAbsolute } from "node:path";

const [target, inputs] = process.argv.slice(2);
if (!target || !inputs || !isAbsolute(target) || !isAbsolute(inputs))
  throw new Error("Expected absolute paths to the target and inputs JSON file");
unpack(target, JSON.parse(read(inputs)));
