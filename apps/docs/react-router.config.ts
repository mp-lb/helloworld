import type { Config } from "@react-router/dev/config";
import { glob } from "node:fs/promises";
import { createGetUrl, getSlugs } from "fumadocs-core/source";

const getUrl = createGetUrl("/docs");

export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    const paths = [...getStaticPaths()];

    for await (const entry of glob("**/*.mdx", { cwd: "../../docs/public" })) {
      const slugs = getSlugs(entry);

      paths.push(getUrl(slugs));
    }

    return paths;
  },
} satisfies Config;
