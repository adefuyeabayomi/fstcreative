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
