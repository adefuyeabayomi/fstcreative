import type { DynamicBlogPost } from "./blog.types";
import { requestInstance } from "../config/axiosInstance";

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

  const response = await requestInstance.get<{ result: T }>(url.toString());
  return response.data.result;
}

export function getDynamicPosts() {
  return query<DynamicBlogPost[]>(`*[_type == "blogPost" && defined(publishedAt)] | order(publishedAt desc) ${projection}`);
}

export function getDynamicPost(slug: string) {
  return query<DynamicBlogPost | null>(
    `*[_type == "blogPost" && slug.current == $slug && defined(publishedAt)][0] ${projection}`,
    { slug },
  );
}

export function getDynamicCategory(slug: string) {
  return query<DynamicBlogPost[]>(
    `*[_type == "blogPost" && defined(publishedAt) && $slug in categories[]->slug.current] | order(publishedAt desc) ${projection}`,
    { slug },
  );
}

export type { BlogImage, BlogSection, DynamicBlogPost } from "./blog.types";
