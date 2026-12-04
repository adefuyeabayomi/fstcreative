export type BlogImage = { url: string; alt?: string; caption?: string };

export type BlogSection =
  | { _type: "richTextSection"; _key: string; heading?: string; body: Array<Record<string, unknown>> }
  | { _type: "imageSection"; _key: string; image: BlogImage; display: "content" | "wide" | "full" }
  | { _type: "carouselSection"; _key: string; heading?: string; images: BlogImage[] }
  | { _type: "pullQuote"; _key: string; quote: string; attribution?: string }
  | { _type: "callToActionSection"; _key: string; heading: string; body?: string; label: string; url: string };

export interface DynamicBlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  publishedAt?: string;
  readingTime?: number;
  featured: boolean;
  featuredImage?: BlogImage;
  author?: { title: string };
  categories: Array<{ _id: string; title: string; slug?: string; description?: string }>;
  sections: BlogSection[];
  seo?: { title?: string; description?: string; noIndex?: boolean };
}

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "jx8w6eg8";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const apiVersion = "2026-11-10";

const projection = `{
  _id, title, "slug": slug.current, excerpt, publishedAt, readingTime, featured,
  "featuredImage": featuredImage{url, alt, caption},
  "author": author->{"title": name},
  "categories": categories[]->{_id, title, "slug": slug.current, description},
  sections, seo
}`;

async function query<T>(groq: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}`);
  url.searchParams.set("query", groq);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(`$${key}`, JSON.stringify(value)));
  const response = await fetch(url, { next: { revalidate: 60 } });
  if (!response.ok) throw new Error("Unable to load blog posts");
  const result = (await response.json()) as { result: T };
  return result.result;
}

export function getDynamicPosts() {
  return query<DynamicBlogPost[]>(`*[_type == "blogPost" && defined(publishedAt)] | order(publishedAt desc) ${projection}`);
}

export function getDynamicPost(slug: string) {
  return query<DynamicBlogPost | null>(`*[_type == "blogPost" && slug.current == $slug && defined(publishedAt)][0] ${projection}`, { slug });
}

export function getDynamicCategory(slug: string) {
  return query<DynamicBlogPost[]>(`*[_type == "blogPost" && defined(publishedAt) && $slug in categories[]->slug.current] | order(publishedAt desc) ${projection}`, { slug });
}
