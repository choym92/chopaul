"use client";

import { useRef, useState } from "react";
import { colorFor, hrefFor, TOPICS, type MapDot, type WorkEntry } from "@/lib/work";
import type { WritingMap } from "@/lib/writing-map";
import { formatDate } from "@/lib/utils";

// What is highlighted on the map: one topic, or everything from one post.
type Active = { topic: string } | { slug: string } | null;

const isActive = (active: Active, dot: MapDot) =>
  active === null || ("topic" in active ? active.topic === dot.topic : active.slug === dot.slug);

// Opens the page at the paragraph itself in browsers that support text fragments.
function paragraphHref(entry: WorkEntry, dot: MapDot) {
  const start = dot.text.replace(/…$/, "").split(" ").slice(0, 6).join(" ");
  return `${hrefFor(entry)}#:~:text=${encodeURIComponent(start).replace(/-/g, "%2D")}`;
}

function Thumbnail({ entry }: { entry: WorkEntry }) {
  if (!entry.image) return null;
  const fromSanity = entry.image.startsWith("https://cdn.sanity.io/");
  const isLogo = (entry.imageRatio ?? 1) > 2.5; // very wide pictures are logos: show them whole
  const size = isLogo ? "w=400" : "w=400&h=266&fit=crop";
  return (
    <div className="w-[88px] md:w-[180px] aspect-[3/2] border border-border overflow-hidden bg-white">
      <img
        src={fromSanity ? `${entry.image}?${size}&auto=format` : entry.image}
        alt=""
        loading="lazy"
        className={`w-full h-full ${isLogo ? "object-contain p-2 md:p-4" : "object-cover object-top"}`}
      />
    </div>
  );
}

function WorkMap({
  entries,
  map: { dots, labels },
  active,
  setActive,
}: {
  entries: WorkEntry[];
  map: WritingMap;
  active: Active;
  setActive: (active: Active) => void;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const lastTapped = useRef<number | null>(null);
  const bySlug = new Map(entries.map((entry) => [entry.slug, entry]));
  const topics = TOPICS.filter((topic) => labels.some((label) => label.topic === topic));
  const activeTopic = active && "topic" in active ? active.topic : null;
  const dot = hovered === null ? null : dots[hovered];
  const dotEntry = dot ? bySlug.get(dot.slug) : null;

  const show = (i: number) => {
    setHovered(i);
    setActive({ topic: dots[i].topic });
  };
  const clear = () => {
    setHovered(null);
    setActive(null);
  };

  return (
    <div className="mb-14">
      {/* Phones get this list; larger screens show the topic names on the map itself. */}
      <div className="flex flex-wrap gap-x-5 gap-y-2 mb-3 font-mono text-xs md:hidden">
        {topics.map((topic) => (
          <button
            key={topic}
            type="button"
            aria-pressed={activeTopic === topic}
            onClick={() => {
              setHovered(null);
              setActive(activeTopic === topic ? null : { topic });
            }}
            className={`flex items-center gap-2 ${
              activeTopic === topic ? "text-text-primary" : "text-text-secondary"
            }`}
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colorFor(topic) }} />
            {topic}
          </button>
        ))}
      </div>

      <div
        className="relative h-[260px] md:h-[340px] border border-border"
        style={{
          backgroundImage: "radial-gradient(var(--color-border) 0.75px, transparent 0.75px)",
          backgroundSize: "14px 14px",
        }}
        onMouseLeave={clear}
      >
        <div className="absolute inset-x-5 inset-y-6 md:inset-x-8 md:inset-y-8">
          {dots.map((d, i) => {
            const entry = bySlug.get(d.slug);
            if (!entry) return null;
            const faded = !isActive(active, d);
            return (
              <a
                key={i}
                href={paragraphHref(entry, d)}
                tabIndex={-1}
                aria-hidden="true"
                className="absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
                style={{ left: `${d.x}%`, top: `${d.y}%`, zIndex: hovered === i ? 10 : 1 }}
                onMouseEnter={() => show(i)}
                onClick={(event) => {
                  // On a touch screen the first tap shows the paragraph, the second opens it.
                  const touch = (event.nativeEvent as PointerEvent).pointerType === "touch";
                  if (touch && lastTapped.current !== i) {
                    event.preventDefault();
                    lastTapped.current = i;
                    show(i);
                  }
                }}
              >
                <span
                  className="block rounded-full transition-all duration-150"
                  style={{
                    width: hovered === i ? 11 : 7,
                    height: hovered === i ? 11 : 7,
                    backgroundColor: colorFor(d.topic),
                    opacity: faded ? 0.15 : 0.85,
                  }}
                />
              </a>
            );
          })}

          {labels.map((label) => (
            <span
              key={label.topic}
              onMouseEnter={() => {
                setHovered(null);
                setActive({ topic: label.topic });
              }}
              className="hidden md:block absolute z-[5] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-sm bg-bg/85 px-1.5 text-sm font-medium cursor-default transition-opacity"
              style={{
                left: `${label.x}%`,
                top: `${label.y}%`,
                color: colorFor(label.topic),
                opacity: activeTopic !== null && activeTopic !== label.topic ? 0.3 : 1,
              }}
            >
              {label.topic}
            </span>
          ))}

          {dot && dotEntry && (
            <div
              className="absolute z-20 w-[250px] md:w-[290px] bg-bg border border-border shadow-sm p-3 pointer-events-none"
              style={{
                ...(dot.x > 50 ? { right: `${100 - dot.x}%` } : { left: `${dot.x}%` }),
                ...(dot.y > 50
                  ? { bottom: `calc(${100 - dot.y}% + 12px)` }
                  : { top: `calc(${dot.y}% + 12px)` }),
              }}
            >
              <div className="font-mono text-[11px] mb-1" style={{ color: colorFor(dot.topic) }}>
                {dot.topic}
              </div>
              <div className="text-text-secondary text-xs leading-relaxed">{dot.text}</div>
              <div className="text-text-muted text-[11px] mt-1.5 truncate">{dotEntry.title}</div>
            </div>
          )}
        </div>
      </div>

      <p className="mt-3 text-text-muted text-xs">
        Each dot is a paragraph from my writing, grouped by topic. Dots that sit close together say
        similar things.
      </p>
    </div>
  );
}

export function WorkIndex({ entries, map }: { entries: WorkEntry[]; map: WritingMap }) {
  const [active, setActive] = useState<Active>(null);
  const topicsOf = (slug: string) =>
    TOPICS.filter((topic) => map.dots.some((dot) => dot.slug === slug && dot.topic === topic));

  return (
    <>
      {map.dots.length > 0 && (
        <WorkMap entries={entries} map={map} active={active} setActive={setActive} />
      )}
      <ol>
        {entries.map((entry) => (
          <li key={`${entry.type}-${entry.slug}`} className="border-t border-border">
            <a
              href={hrefFor(entry)}
              onMouseEnter={() => setActive({ slug: entry.slug })}
              onMouseLeave={() => setActive(null)}
              className="group grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[150px_minmax(0,1fr)_180px] gap-x-6 md:gap-x-8 gap-y-2 py-7"
            >
              <time
                dateTime={entry.date}
                className="font-mono text-xs text-text-muted col-span-2 md:col-span-1 md:pt-1.5"
              >
                {formatDate(entry.date)}
              </time>
              <div className="md:max-w-[720px]">
                <h2 className="text-text-primary text-lg font-medium leading-snug group-hover:underline underline-offset-4 decoration-1">
                  {entry.title}
                </h2>
                {entry.description && (
                  <p className="text-text-secondary text-sm leading-relaxed mt-1.5">
                    {entry.description}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3 font-mono text-[11px] text-text-muted">
                  {topicsOf(entry.slug).map((topic) => (
                    <span key={topic} className="flex items-center gap-2 text-text-secondary">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: colorFor(topic) }}
                      />
                      {topic}
                    </span>
                  ))}
                  <span>{entry.type === "post" ? "writing" : "project"}</span>
                  {entry.tags?.slice(0, 5).map((tag) => <span key={tag}>{tag}</span>)}
                </div>
              </div>
              <Thumbnail entry={entry} />
            </a>
          </li>
        ))}
      </ol>
    </>
  );
}
