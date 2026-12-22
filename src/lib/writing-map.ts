import writingMap from "@/data/writing-map.json";
import type { MapDot, WorkEntry } from "@/lib/work";

// Made by scripts/writing-map. Kept out of work.ts so the data is not bundled for the browser.
export function dotsFor(entries: WorkEntry[]): MapDot[] {
  const slugs = new Set(entries.map((entry) => entry.slug));
  return (writingMap as MapDot[]).filter((dot) => slugs.has(dot.slug));
}
