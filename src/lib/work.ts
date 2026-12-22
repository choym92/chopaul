export type WorkEntry = {
  type: "post" | "project";
  title: string;
  slug: string;
  description?: string;
  date: string;
  tags?: string[];
};

export type MapDot = {
  slug: string;
  section: string;
  text: string;
  x: number; // 0-100, left to right
  y: number; // 0-100, top to bottom
};

// Short names for the map legend. Anything missing here falls back to its title.
const LABELS: Record<string, string> = {
  "i-wanted-jarvis": "Kalman",
  "chronos2-zero-shot-demand-forecasting-supply-chain": "Chronos-2",
  "ml-embedding-pipeline-financial-news-ranking": "News ranking",
  araverus: "Araverus",
  draftingalpha: "DraftingAlpha",
};

const COLORS: Record<string, string> = {
  "i-wanted-jarvis": "#d9622b",
  "chronos2-zero-shot-demand-forecasting-supply-chain": "#b8862b",
  "ml-embedding-pipeline-financial-news-ranking": "#8a5fb0",
  araverus: "#3b6fb6",
  draftingalpha: "#4d8f5a",
};
const FALLBACK_COLOR = "#777777";

export const labelFor = (entry: WorkEntry) => LABELS[entry.slug] ?? entry.title;
export const colorFor = (slug: string) => COLORS[slug] ?? FALLBACK_COLOR;
export const hrefFor = (entry: WorkEntry) =>
  entry.type === "post" ? `/blog/${entry.slug}` : `/projects/${entry.slug}`;
