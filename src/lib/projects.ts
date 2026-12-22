import { type CollectionEntry, getCollection } from "astro:content";

export type Project = CollectionEntry<"projects">;

export const AREAS = [
  {
    name: "Machine learning",
    slug: "machine-learning",
    blurb:
      "Mostly the question of when a method stops working. The best results here are the ones that explain a failure.",
  },
  {
    name: "Language models",
    slug: "language-models",
    blurb:
      "Getting models to do things they weren't trained for, and getting them to admit when they aren't sure.",
  },
  {
    name: "Products",
    slug: "products",
    blurb: "Things with users. A fencing club, a team of alumni, and anyone holding a CSV.",
  },
] as const;

export const areaSlug = (name: string) => AREAS.find((a) => a.name === name)?.slug ?? "";

/** Every project, in editorial order. */
export async function getProjects(): Promise<Project[]> {
  const all = await getCollection("projects");
  return all.sort((a, b) => a.data.order - b.data.order);
}

export const byDate = (a: Project, b: Project) =>
  b.data.date.getTime() - a.data.date.getTime() || a.data.order - b.data.order;

export const formatDate = (d: Date, month: "short" | "long" = "short") =>
  d.toLocaleDateString("en-US", { month, year: "numeric", timeZone: "UTC" });

export function readingMinutes(p: Project): number {
  const words = `${p.body ?? ""} ${p.data.whatBroke ?? ""}`.split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}
