import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    area: z.enum(["Machine learning", "Language models", "Products"]),
    kicker: z.string(),
    dek: z.string().max(120),
    // First of the month the project shipped or last changed. Only month and year are shown.
    date: z.coerce.date(),
    role: z.string(),
    stack: z.array(z.string()),
    links: z
      .object({
        github: z.string().url().optional(),
        live: z.string().url().optional(),
        devpost: z.string().url().optional(),
        paper: z.string().url().optional(),
        demo: z.string().url().optional(),
        npm: z.string().url().optional(),
      })
      .default({}),
    status: z.enum(["shipped", "archived", "in_progress"]),
    // Shown on the home page, at most three per area.
    featured: z.boolean().default(false),
    whatBroke: z.string().optional(),
    order: z.number().int().default(100),
  }),
});

export const collections = { projects };
