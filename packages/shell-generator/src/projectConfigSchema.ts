import { z } from "zod";

const slugSchema = z.string().regex(/^[a-z]+(?:-[a-z]+)*$/);

/**
 * The setup inputs the shell depends on, with the defaults the
 * `fssstack-setup` skill documents (`skills/fssstack-setup/inputs.md` in `mp-lb/fssstack`).
 * Other fields are accepted and ignored.
 */
export const projectConfigSchema = z.object({
  name: z.string().min(1).default("My App"),
  slug: slugSchema.default("my-app"),
  emoji: z.string().min(1).default("🚀"),
  description: z.string().min(1),
  packagePrefix: z
    .string()
    .regex(/^@[a-z0-9][a-z0-9-]*$/)
    .default("@fssstack"),
  backendServices: z.array(slugSchema).default(["backend"]),
  frontendClients: z
    .array(
      z.object({
        slug: slugSchema,
        type: z.enum(["react-vite", "react-nextjs", "react-fumadocs"]),
      }),
    )
    .default([{ slug: "frontend", type: "react-vite" }]),
  libraryPackages: z.array(slugSchema).default([]),
  /** `null` means the React frontends are scaffolded without shadcn/ui. */
  shadcnPreset: z.string().min(1).nullable().default("b1a1M7Tvs"),
});

export type ProjectConfig = z.infer<typeof projectConfigSchema>;
