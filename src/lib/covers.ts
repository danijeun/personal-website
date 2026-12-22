import type { ImageMetadata } from "astro";

// Project covers live in src/assets/covers/<slug>.webp, one painting per project.
// A project without an image, or without a description here, fails the build.
const files = import.meta.glob<ImageMetadata>("../assets/covers/*.webp", {
  import: "default",
  eager: true,
});

const ALT: Record<string, string> = {
  "vector-search":
    "Small boats scattered across a misty bay at sunrise. The far ones almost disappear.",
  "wrf-rl": "A woman with a parasol on a path through ripe wheat, under heavy broken cloud.",
  "football-without-xg":
    "A football match in a park on an autumn afternoon, seen from across the pitch.",
  "credit-card-default":
    "A wet boulevard in the evening. Shop lights run down both sides and reflect in the street.",
  "heart-disease": "Foxgloves in pink, violet and white beside a sunlit garden path.",
  heirloom: "An open handwritten notebook on a table by a sunny window, next to a vase of flowers.",
  "fanar-mcp": "A red and white lighthouse on a cliff at dusk, with waves breaking below.",
  "rana-cli":
    "A lily pond with pink and white flowers. A small green frog sits on one of the pads.",
  "njfa-website": "Two fencers in white crossing blades in a hall with tall arched windows.",
  foresee: "A row of poplars along a river, each one taller than the last.",
  njitfencingmemories:
    "Friends around a long table in a garden at dusk, under strings of lanterns.",
  "lets-play-brisca":
    "Four Spanish cards on a white tablecloth in dappled shade, with oranges and a glass of red wine.",
  "digital-postcards": "A beach with striped parasols and sailing boats under white clouds.",
  home: "A wide river in the morning, with sailing boats, poplars, a stone bridge and a bank of wildflowers.",
};

export function cover(id: string): { src: ImageMetadata; alt: string } {
  const src = files[`../assets/covers/${id}.webp`];
  const alt = ALT[id];
  if (!src || !alt) throw new Error(`No cover image or description for "${id}"`);
  return { src, alt };
}
