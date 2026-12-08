import { mergeConfig } from "vitest/config";
import reactConfig from "../../etc/vitest.react.config";
import viteConfig from "./vite.config";

export default mergeConfig(mergeConfig(viteConfig, reactConfig), {
  test: { setupFiles: ["./src/test/setup.ts"] },
});
