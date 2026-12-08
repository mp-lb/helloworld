/** `my-app` → `MY_APP`. */
export const toEnvName = (slug: string) =>
  slug.toUpperCase().replaceAll("-", "_");
