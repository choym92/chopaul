export type WorkEntry = {
  type: "post" | "project";
  title: string;
  slug: string;
  description?: string;
  date: string;
  tags?: string[];
  image?: string; // cover from Sanity, or the first video's poster under public/
  imageRatio?: number; // width / height, only for Sanity covers
};

export type MapDot = {
  slug: string;
  topic: string;
  text: string;
  x: number; // 0-100, left to right
  y: number; // 0-100, top to bottom
};

export type MapLabel = { topic: string; x: number; y: number };

// Topics on the writing map, in legend order. scripts/writing-map/topics.json says which text is which.
const TOPIC_COLORS: Record<string, string> = {
  Robots: "#d9622b",
  "LLMs and memory": "#c2477f",
  Finance: "#3b6fb6",
  "Search and ranking": "#8a5fb0",
  Forecasting: "#a87716",
  "Reinforcement learning": "#4d8f5a",
};

export const TOPICS = Object.keys(TOPIC_COLORS);
export const colorFor = (topic: string) => TOPIC_COLORS[topic] ?? "#777777";
export const hrefFor = (entry: WorkEntry) =>
  entry.type === "post" ? `/blog/${entry.slug}` : `/projects/${entry.slug}`;
