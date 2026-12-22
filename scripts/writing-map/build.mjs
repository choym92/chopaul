// Builds src/data/writing-map.json: one dot per paragraph of every post and project,
// placed by text embedding + UMAP. Usage: npm install && npm run build
// Pass a JSON file of [{ slug, section, text }] to skip reading from Sanity.
import fs from "node:fs";
import { initModel } from "@energetic-ai/embeddings";
import { modelSource } from "@energetic-ai/model-embeddings-en";
import { UMAP } from "umap-js";

const PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "une0zsrz";
const DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const OUT = new URL("../../src/data/writing-map.json", import.meta.url);

const N_NEIGHBORS = 12;
const MIN_DIST = 0.4;
const SEED = 1;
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

const items = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], "utf8")) : await readSanity();
const model = await initModel(modelSource);
const vectors = await model.embed(items.map(({ section, text }) => (section ? `${section}. ${text}` : text)));
const points = new UMAP({
  nComponents: 2,
  nNeighbors: N_NEIGHBORS,
  minDist: MIN_DIST,
  nEpochs: 600,
  random: seeded(SEED),
  distanceFn: cosineDistance,
}).fit(vectors);

const scale = (axis) => {
  const values = points.map((point) => point[axis]);
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  return (value) => (value - min) / range;
};
const sx = scale(0);
const sy = scale(1);
const percent = (value) => Math.round(value * 1000) / 10;

const dots = items.map(({ slug, section, text }, i) => ({
  slug,
  section,
  text: shorten(text),
  x: percent(sx(points[i][0])),
  y: percent(1 - sy(points[i][1])),
}));
fs.writeFileSync(OUT, `[\n${dots.map((dot) => JSON.stringify(dot)).join(",\n")}\n]\n`);
console.log(`${dots.length} dots written`);
