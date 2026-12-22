type Span = { text?: string; marks?: string[] };
type MarkDef = { _key: string; _type: string; href?: string };
type Block = { _type: string; _key?: string; children?: Span[]; markDefs?: MarkDef[] };

const plain = (spans: Span[] = []) => spans.map((span) => span.text ?? "").join("").trim();

function Text({ spans = [], markDefs = [] }: { spans?: Span[]; markDefs?: MarkDef[] }) {
  return spans.map((span, i) => {
    const href = markDefs.find((mark) => mark._type === "link" && span.marks?.includes(mark._key))?.href;
    if (!href) return <span key={i}>{span.text}</span>;
    return (
      <a
        key={i}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-text-primary underline underline-offset-2"
      >
        {span.text}
      </a>
    );
  });
}

// Shows the "Now" text from /about under the hero. A paragraph that opens in bold
// becomes a column with that bold text as its heading.
export function Now({ content }: { content: unknown[] | null }) {
  const blocks = ((content ?? []) as Block[]).filter((block) => block._type === "block");
  if (blocks.length === 0) return null;

  const isTopic = (block: Block) => block.children?.[0]?.marks?.includes("strong") ?? false;
  const firstTopic = blocks.findIndex(isTopic);
  const lead = firstTopic === -1 ? blocks : blocks.slice(0, firstTopic);
  const topics = blocks.filter(isTopic);
  const rest = firstTopic === -1 ? [] : blocks.slice(firstTopic).filter((block) => !isTopic(block));

  return (
    <section id="now" className="px-6 pt-6 pb-20 border-b border-divider">
      <div className="mx-auto max-w-[1200px]">
        {lead.map((block, i) => (
          <p
            key={block._key ?? i}
            className="text-text-primary text-xl md:text-2xl leading-snug max-w-[760px] mb-4 text-pretty"
          >
            <Text spans={block.children} markDefs={block.markDefs} />
          </p>
        ))}
        {topics.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8 mt-10">
            {topics.map((block, i) => (
              <div key={block._key ?? i} className="border-t border-text-primary pt-4">
                <h2 className="text-text-primary text-base font-medium mb-2">
                  {plain(block.children?.slice(0, 1)).replace(/\.$/, "")}
                </h2>
                <p className="text-text-secondary text-sm leading-relaxed">
                  <Text spans={block.children?.slice(1)} markDefs={block.markDefs} />
                </p>
              </div>
            ))}
          </div>
        )}
        {rest.map((block, i) => (
          <p key={block._key ?? i} className="text-text-secondary text-sm leading-relaxed mt-10">
            <Text spans={block.children} markDefs={block.markDefs} />
          </p>
        ))}
      </div>
    </section>
  );
}
