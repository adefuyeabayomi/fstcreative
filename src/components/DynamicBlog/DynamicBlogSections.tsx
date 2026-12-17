import Link from "next/link";
import type { BlogSection } from "@/lib/services";

type PortableMarkDef = {
  _key?: string;
  _type?: string;
  href?: string;
};

type PortableSpan = {
  _key?: string;
  text?: string;
  marks?: string[];
};

type PortableBlock = {
  _key?: string;
  style?: string;
  listItem?: "bullet" | "number";
  children?: PortableSpan[];
  markDefs?: PortableMarkDef[];
};

function renderSpans(block: PortableBlock, lineIndex?: number) {
  const markDefs = block.markDefs || [];

  return (block.children || []).map((span, index) => {
    const marks = span.marks || [];
    const lines = (span.text || "").split("\n");
    const content = lineIndex === undefined ? span.text || "" : lines[lineIndex] || "";
    const linkMark = markDefs.find(
      (definition) => definition._key && marks.includes(definition._key),
    );

    let rendered: React.ReactNode = content;
    if (marks.includes("em")) rendered = <em>{rendered}</em>;
    if (marks.includes("strong")) {
      rendered = <strong className="font-semibold text-ink">{rendered}</strong>;
    }
    if (linkMark?.href) {
      rendered = (
        <a
          href={linkMark.href}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-brand underline underline-offset-2"
        >
          {rendered}
        </a>
      );
    }

    return <span key={`${span._key || index}-${lineIndex ?? "all"}`}>{rendered}</span>;
  });
}

function lineCount(block: PortableBlock) {
  // Some older Portable Text entries stored each list line as an unmarked
  // child span instead of putting the lines in one span separated by \n.
  if (
    (block.children || []).length > 1 &&
    block.children?.every((span) => !(span.marks || []).length && !span.text?.includes("\n"))
  ) {
    return block.children.length;
  }
  return Math.max(1, ...(block.children || []).map((span) => (span.text || "").split("\n").length));
}

function listLineText(block: PortableBlock, lineIndex: number) {
  const children = block.children || [];
  const legacyChildLines =
    children.length > 1 &&
    children.every((span) => !(span.marks || []).length && !span.text?.includes("\n"));
  return legacyChildLines ? children[lineIndex]?.text || "" : undefined;
}

function blockText(block: PortableBlock) {
  return (block.children || []).map((span) => span.text || "").join("");
}

function markdownListType(block: PortableBlock) {
  const lines = blockText(block).split("\n").filter((line) => line.trim());
  if (lines.length > 0 && lines.every((line) => /^[-*]\s/.test(line))) return "bullet" as const;
  if (lines.length > 0 && lines.every((line) => /^\d+\.\s/.test(line))) return "number" as const;
  return undefined;
}

function renderBlock(block: PortableBlock, index: number) {
  const content = renderSpans(block);
  const key = block._key || index;

  if (block.style === "h2" || block.style === "h3" || block.style === "h4") {
    const className =
      block.style === "h2"
        ? "pt-5 font-quicksand text-2xl font-semibold text-royal-ink"
        : "pt-4 font-quicksand text-xl font-semibold text-royal-ink";
    const Tag = block.style;
    return <Tag key={key} className={className}>{content}</Tag>;
  }

  if (block.style === "blockquote") {
    return (
      <blockquote
        key={key}
        className="border-l-2 border-royal/40 pl-4 italic text-slate-600"
      >
        {content}
      </blockquote>
    );
  }

  return (
    <p key={key} className="whitespace-pre-wrap leading-7">
      {content}
    </p>
  );
}

function PortableText({ blocks }: { blocks: Array<Record<string, unknown>> }) {
  const portableBlocks = blocks as PortableBlock[];
  const rendered: React.ReactNode[] = [];
  let index = 0;

  while (index < portableBlocks.length) {
    const block = portableBlocks[index];

    const listType = block.listItem || markdownListType(block);
    if (listType === "bullet" || listType === "number") {
      const items: React.ReactNode[] = [];

      while (
        index < portableBlocks.length &&
        (portableBlocks[index].listItem || markdownListType(portableBlocks[index])) === listType
      ) {
        const item = portableBlocks[index];
        for (let lineIndex = 0; lineIndex < lineCount(item); lineIndex += 1) {
          const isRawMarkdown = !item.listItem;
          const legacyLine = listLineText(item, lineIndex);
          items.push(
            <li key={`${item._key || index}-${lineIndex}`}>
              {legacyLine !== undefined
                ? legacyLine
                : isRawMarkdown
                ? (blockText(item).split("\n").filter((line) => line.trim())[lineIndex] || "").replace(/^([-*]|\d+\.)\s+/, "")
                : renderSpans(item, lineIndex)}
            </li>,
          );
        }
        index += 1;
      }

      const List = listType === "bullet" ? "ul" : "ol";
      rendered.push(
        <List
          key={`list-${index}`}
          className={listType === "bullet" ? "my-4 list-disc space-y-1 pl-6" : "my-4 list-decimal space-y-1 pl-6"}
        >
          {items}
        </List>,
      );
      continue;
    }

    rendered.push(renderBlock(block, index));
    index += 1;
  }

  return <div className="space-y-3 text-[15px] leading-7 text-slate-700">{rendered}</div>;
}

export function DynamicBlogSections({ sections }: { sections: BlogSection[] }) {
  return (
    <div className="space-y-10">
      {sections.map((section) => {
        if (section._type === "richTextSection") {
          return (
            <section key={section._key}>
              {section.heading && (
                <h2 className="mb-3 font-quicksand text-2xl font-semibold text-royal-ink">
                  {section.heading}
                </h2>
              )}
              <PortableText blocks={section.body} />
            </section>
          );
        }

        if (section._type === "imageSection") {
          return (
            <figure
              key={section._key}
              className={section.display === "full" ? "-mx-4 sm:-mx-8" : ""}
            >
              <img
                src={section.image.url}
                alt={section.image.alt || ""}
                className="w-full rounded-card object-cover"
              />
              {section.image.caption && (
                <figcaption className="mt-2 text-center text-xs text-slate-500">
                  {section.image.caption}
                </figcaption>
              )}
            </figure>
          );
        }

        if (section._type === "carouselSection") {
          return (
            <section key={section._key}>
              {section.heading && (
                <h2 className="mb-3 font-quicksand text-2xl font-semibold text-royal-ink">
                  {section.heading}
                </h2>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                {section.images.map((image, index) => (
                  <img
                    key={image.url || index}
                    src={image.url}
                    alt={image.alt || ""}
                    className="w-full rounded-card object-cover"
                  />
                ))}
              </div>
            </section>
          );
        }

        if (section._type === "pullQuote") {
          return (
            <blockquote
              key={section._key}
              className="border-l-4 border-royal bg-royal/5 px-6 py-5 font-quicksand text-xl font-semibold italic text-royal-ink"
            >
              “{section.quote}”
              {section.attribution && (
                <cite className="mt-2 block text-sm font-sans not-italic text-slate-500">
                  — {section.attribution}
                </cite>
              )}
            </blockquote>
          );
        }

        return (
          <section key={section._key} className="rounded-card bg-royal p-6 text-white">
            <h2 className="font-quicksand text-xl font-semibold">{section.heading}</h2>
            {section.body && <p className="mt-2 leading-7 text-white/80">{section.body}</p>}
            <Link
              href={section.url}
              className="mt-4 inline-flex rounded-pill bg-white px-4 py-2 text-sm font-semibold text-royal no-underline"
            >
              {section.label}
            </Link>
          </section>
        );
      })}
    </div>
  );
}
