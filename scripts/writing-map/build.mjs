// Builds src/data/writing-map.json: one dot per paragraph of every post and project,
// colored by topic (topics.json) and placed by text embedding + UMAP.
// Usage: npm install && npm run build
// Pass a JSON file of [{ slug, section, text }] to skip reading from Sanity.
import fs from "node:fs";
import { initModel } from "@energetic-ai/embeddings";
import { modelSource } from "@energetic-ai/model-embeddings-en";
import { UMAP } from "umap-js";

const PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "une0zsrz";
const DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const OUT = new URL("../../src/data/writing-map.json", import.meta.url);

const TOPICS = JSON.parse(fs.readFileSync(new URL("topics.json", import.meta.url), "utf8"));

const N_NEIGHBORS = 40;
const MIN_DIST = 0.8;
const SEED = 2;
const TOPIC_PULL = 0.6; // how strongly a paragraph is pulled toward its topic, 0 = not at all
const MIN_CHARS = 70;

async function readSanity() {
  const query = `*[_type in ["post", "project"]] | order(_type desc, slug.current asc) { "slug": slug.current, body }`;
  const url = `https://${PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${DATASET}?query=${encodeURIComponent(query)}`;
  const { result } = await (await fetch(url)).json();
  const items = [];
  for (const { slug, body } of result) {
    let section = "";
    for (const block of body || []) {
      if (block._type !== "block") continue;
      const text = block.children.map((child) => child.text || "").join("").trim();
      if (/^h\d$/.test(block.style)) section = text;
      else if (section !== "Tech Stack" && text.length >= MIN_CHARS) items.push({ slug, section, text });
    }
  }
  return items;
}

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cosineDistance(a, b) {
  let dot = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    aa += a[i] * a[i];
    bb += b[i] * b[i];
  }
  return 1 - dot / Math.sqrt(aa * bb);
}

function shorten(text) {
  if (text.length <= 130) return text;
  const cut = text.slice(0, 130);
  return `${cut.slice(0, cut.lastIndexOf(" "))}\u2026`;
}

function topicOf({ slug, section }) {
  const topic = TOPICS.sections[slug]?.[section] ?? TOPICS.defaults[slug];
  if (!topic) throw new Error(`No topic for "${slug}". Add it to topics.json.`);
  return topic;
}

// Finds a spot for each topic's name: near the middle of its dots, covering as few dots as possible.
// Sizes are the desktop map in src/components/work-index.tsx.
function placeLabels(dots) {
  const WIDTH = 1136, HEIGHT = 276;
  const placed = [];
  const bySize = [...new Set(dots.map((dot) => dot.topic))]
    .map((topic) => ({ topic, own: dots.filter((dot) => dot.topic === topic) }))
    .sort((a, b) => a.own.length - b.own.length);
  for (const { topic, own } of bySize) {
    const mid = (key) => own.reduce((sum, dot) => sum + dot[key], 0) / own.length;
    const cx = mid("x"), cy = mid("y");
    const w = topic.length * 8 + 12, h = 22;
    let best = null;
    for (let x = 6; x <= 94; x += 0.5) {
      for (let y = -4; y <= 104; y += 1) {
        const near = (other, dx, dy) =>
          Math.abs(((other.x - x) / 100) * WIDTH) < dx && Math.abs(((other.y - y) / 100) * HEIGHT) < dy;
        const covered = dots.filter((dot) => near(dot, w / 2 + 5, h / 2 + 4)).length;
        const clash = placed.filter((label) => near(label, (w + label.w) / 2 + 8, h + 4)).length;
        const away = Math.hypot(((x - cx) / 100) * WIDTH, ((y - cy) / 100) * HEIGHT);
        const cost = covered * 60 + clash * 1000 + away;
        if (!best || cost < best.cost) best = { topic, x, y, w, cost };
      }
    }
    placed.push(best);
  }
  return placed.map(({ topic, x, y }) => ({ topic, x, y }));
}

const items = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], "utf8")) : await readSanity();
const model = await initModel(modelSource);
const vectors = await model.embed(items.map(({ section, text }) => (section ? `${section}. ${text}` : text)));
const topics = items.map(topicOf);
const names = [...new Set(topics)];
const nameVectors = await model.embed(names);
const pulled = vectors.map((vector, i) => {
  const name = nameVectors[names.indexOf(topics[i])];
  return Array.from(vector, (value, j) => value + TOPIC_PULL * name[j]);
});
const points = new UMAP({
  nComponents: 2,
  nNeighbors: N_NEIGHBORS,
  minDist: MIN_DIST,
  nEpochs: 500,
  random: seeded(SEED),
  distanceFn: cosineDistance,
}).fit(pulled);

const scale = (axis) => {
  const values = points.map((point) => point[axis]);
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  return (value) => (value - min) / range;
};
const sx = scale(0);
const sy = scale(1);
const percent = (value) => Math.round(value * 1000) / 10;

const dots = items.map(({ slug, text }, i) => ({
  slug,
  topic: topics[i],
  text: shorten(text),
  x: percent(sx(points[i][0])),
  y: percent(1 - sy(points[i][1])),
}));
const rows = (list) => list.map((row) => `    ${JSON.stringify(row)}`).join(",\n");
fs.writeFileSync(OUT, `{\n  "labels": [\n${rows(placeLabels(dots))}\n  ],\n  "dots": [\n${rows(dots)}\n  ]\n}\n`);
console.log(`${dots.length} dots written`);
