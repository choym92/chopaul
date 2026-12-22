import writingMap from "@/data/writing-map.json";
import type { MapDot, MapLabel, WorkEntry } from "@/lib/work";

export type WritingMap = { dots: MapDot[]; labels: MapLabel[] };

// Made by scripts/writing-map. Kept out of work.ts so the data is not bundled for the browser.
export function mapFor(entries: WorkEntry[]): WritingMap {
  const slugs = new Set(entries.map((entry) => entry.slug));
  const dots = writingMap.dots.filter((dot) => slugs.has(dot.slug));
  const topics = new Set(dots.map((dot) => dot.topic));
  return { dots, labels: writingMap.labels.filter((label) => topics.has(label.topic)) };
}
