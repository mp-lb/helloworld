import { z } from "zod";

const slug = z.string().regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);

const reserved = [
  "scripts",
  "unpack",
  "core",
  "server",
  "trpc",
  "node_modules",
  "dist",
  "coverage",
  "constructor",
];

export const projectConfigSchema = z
  .strictObject({
    name: z
      .string()
      .trim()
      .regex(/^[\p{L}\p{N} .,_!()'-]+$/u)
      .default("My App"),
    slug: slug.default("my-app"),
    description: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .regex(/^[^\r\n]+$/),
    githubRepository: z.string().regex(/^[\w-]+\/[\w-][\w.-]*$/),
    packagePrefix: z
      .string()
      .regex(/^@[a-z0-9][a-z0-9-]*$/)
      .default("@fssstack"),
    backendServices: z.array(slug).default(["backend"]),
    frontendClients: z
      .array(
        z.strictObject({
          slug,
          type: z.enum(["react-vite", "react-nextjs", "react-fumadocs"]),
        }),
      )
      .default([{ slug: "frontend", type: "react-vite" }]),
    libraryPackages: z.array(slug).default([]),
    shadcnPreset: z
      .string()
      .regex(/^[\w-]+$/)
      .nullable()
      .optional(),
    extensions: z.array(slug).optional(),
  })
  .refine((p) => {
    const names = [
      ...reserved,
      ...p.backendServices,
      ...p.frontendClients.map((f) => f.slug),
      ...p.libraryPackages,
    ];

    return names.length === new Set(names).size;
  }, "Duplicate or reserved app/package slug");

export type ProjectConfig = z.infer<typeof projectConfigSchema>;
