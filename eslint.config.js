import { createBaseEslintConfig } from "@mp-lb/fssstack-config/eslint";

export default [
  {
    ignores: [
      "apps/*/build/**",
      "apps/*/.react-router/**",
      "apps/*/.source/**",
    ],
  },
  ...createBaseEslintConfig({
    project: [
      "./apps/**/tsconfig.json",
      "./apps/**/tsconfig.app.json",
      "./packages/**/tsconfig.json",
    ],
    tsconfigRootDir: import.meta.dirname,
  }),
  {
    files: [
      "apps/*/src/app/**/{layout,loading,not-found,page}.tsx",
      "apps/*/app/routes.ts",
      "apps/*/react-router.config.ts",
    ],
    rules: { "import/no-default-export": "off" },
  },
];
