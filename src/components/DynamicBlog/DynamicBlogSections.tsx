import Link from "next/link";
import type { BlogSection } from "@/lib/sanityBlog";

function PortableText({ blocks }: { blocks: Array<Record<string, unknown>> }) {
  return <div className="space-y-3 text-[15px] leading-7 text-slate-700">{blocks.map((block, index) => {
    const children = (block.children as Array<{ text?: string }> | undefined) || [];
    const text = children.map((child) => child.text || "").join("");
    if (!text) return null;
    const style = block.style as string;
    if (style === "h2" || style === "h3" || style === "h4") {
      const Tag = style as "h2" | "h3" | "h4";
      return <Tag key={index} className="pt-4 font-quicksand text-xl font-semibold text-royal-ink">{text}</Tag>;
    }
    return <p key={index}>{text}</p>;
  })}</div>;
}

export function DynamicBlogSections({ sections }: { sections: BlogSection[] }) {
  return <div className="space-y-10">{sections.map((section) => {
    if (section._type === "richTextSection") return <section key={section._key}>{section.heading && <h2 className="mb-3 font-quicksand text-2xl font-semibold text-royal-ink">{section.heading}</h2>}<PortableText blocks={section.body} /></section>;
    if (section._type === "imageSection") return <figure key={section._key} className={section.display === "full" ? "-mx-4 sm:-mx-8" : ""}><img src={section.image.url} alt={section.image.alt || ""} className="w-full rounded-card object-cover" />{section.image.caption && <figcaption className="mt-2 text-center text-xs text-slate-500">{section.image.caption}</figcaption>}</figure>;
    if (section._type === "carouselSection") return <section key={section._key}>{section.heading && <h2 className="mb-3 font-quicksand text-2xl font-semibold text-royal-ink">{section.heading}</h2>}<div className="grid gap-4 sm:grid-cols-2">{section.images.map((image) => <img key={image.url} src={image.url} alt={image.alt || ""} className="w-full rounded-card object-cover" />)}</div></section>;
    if (section._type === "pullQuote") return <blockquote key={section._key} className="border-l-4 border-royal bg-royal/5 px-6 py-5 font-quicksand text-xl font-semibold italic text-royal-ink">“{section.quote}”{section.attribution && <cite className="mt-2 block text-sm font-sans not-italic text-slate-500">— {section.attribution}</cite>}</blockquote>;
    return <section key={section._key} className="rounded-card bg-royal p-6 text-white"><h2 className="font-quicksand text-xl font-semibold">{section.heading}</h2>{section.body && <p className="mt-2 leading-7 text-white/80">{section.body}</p>}<Link href={section.url} className="mt-4 inline-flex rounded-pill bg-white px-4 py-2 text-sm font-semibold text-royal no-underline">{section.label}</Link></section>;
  })}</div>;
}
