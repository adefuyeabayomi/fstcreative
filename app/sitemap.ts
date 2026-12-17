import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/siteUrl";
import { getDynamicPosts } from "@/lib/services";

type SitemapEntry = MetadataRoute.Sitemap[number];

const publicRoutes: Array<Pick<SitemapEntry, "url" | "changeFrequency" | "priority"> & { path: string }> = [
  { path: "/", url: "", changeFrequency: "weekly", priority: 1 },
  { path: "/pricing", url: "", changeFrequency: "monthly", priority: 0.9 },
  { path: "/blog", url: "", changeFrequency: "weekly", priority: 0.8 },
  { path: "/careers", url: "", changeFrequency: "monthly", priority: 0.7 },
  { path: "/bootcamps", url: "", changeFrequency: "monthly", priority: 0.7 },
  { path: "/quotation-request", url: "", changeFrequency: "monthly", priority: 0.5 },
];

function categorySlug(title: string) {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const generatedAt = new Date();

  let posts = await getDynamicPosts().catch(() => []);
  const entries: MetadataRoute.Sitemap = publicRoutes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: generatedAt,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const categories = new Map<string, { slug: string; lastModified?: string }>();
  for (const post of posts) {
    entries.push({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.publishedAt || generatedAt,
      changeFrequency: "monthly",
      priority: 0.7,
    });

    for (const category of post.categories) {
      const slug = category.slug || categorySlug(category.title);
      const existing = categories.get(slug);
      if (!existing || (post.publishedAt && (!existing.lastModified || post.publishedAt > existing.lastModified))) {
        categories.set(slug, { slug, lastModified: post.publishedAt });
      }
    }
  }

  for (const category of categories.values()) {
    entries.push({
      url: `${baseUrl}/blog/category/${category.slug}`,
      lastModified: category.lastModified || generatedAt,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  return entries;
}
