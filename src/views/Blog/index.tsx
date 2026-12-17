"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FeaturedCard, formatPublishedDate } from "../../components/BlogCard/BlogCardMain";
import { useDash } from "../../contexts/DashContext";
import { widthControlClass } from "@/styles/widthControl";
import { cn } from "@/lib/cn";
import type { DynamicBlogPost } from "@/lib/services";

type BlogFilter = "all" | "featured" | `category:${string}`;

function categorySlug(title: string) {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function postImage(post: DynamicBlogPost, className = "h-full w-full object-cover") {
  return post.featuredImage?.url ? (
    <img
      src={post.featuredImage.url}
      alt={post.featuredImage.alt || ""}
      className={className}
    />
  ) : (
    <div className="flex h-full min-h-48 items-center justify-center bg-surface-canvas text-sm text-ink-subdued">
      Five &amp; Six Technologies
    </div>
  );
}

export default function Blog({ dynamicPosts = [] }: { dynamicPosts?: DynamicBlogPost[] }): React.JSX.Element {
  const [activeFilter, setActiveFilter] = useState<BlogFilter>("all");
  const { updateDashStatus } = useDash();

  useEffect(() => {
    updateDashStatus(false);
    window.scrollTo(0, 0);
  }, [updateDashStatus]);

  const categories = useMemo(() => {
    const map = new Map<string, { key: string; title: string; slug: string; count: number }>();
    dynamicPosts.forEach((post) => {
      post.categories.forEach((category) => {
        const slug = category.slug || categorySlug(category.title);
        const key = category._id || slug;
        const existing = map.get(key);
        if (existing) existing.count += 1;
        else map.set(key, { key, title: category.title, slug, count: 1 });
      });
    });
    return [...map.values()].sort((a, b) => a.title.localeCompare(b.title));
  }, [dynamicPosts]);

  const filteredPosts = useMemo(() => {
    if (activeFilter === "all") return dynamicPosts;
    if (activeFilter === "featured") return dynamicPosts.filter((post) => post.featured);
    const categoryId = activeFilter.slice("category:".length);
    return dynamicPosts.filter((post) =>
      post.categories.some((category) => (category._id || category.slug || categorySlug(category.title)) === categoryId),
    );
  }, [activeFilter, dynamicPosts]);

  const featuredPost = filteredPosts.find((post) => post.featured) || filteredPosts[0];
  const latestPosts = filteredPosts.filter((post) => post._id !== featuredPost?._id);

  return (
    <main className="bg-white pb-20">
      <div className={widthControlClass}>
        <div className="pt-14 text-center">
          <span className="inline-flex h-7 items-center rounded-full bg-royal/5 px-3 text-[12px] font-medium text-royal">
            Blog
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl font-quicksand text-[32px] font-semibold leading-tight tracking-[-0.02em] text-royal-ink sm:text-[42px]">
            Get exciting updates in the creative world
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-7 text-slate-600">
            Delve into creative design, tech innovations, software development,
            physics, entrepreneurship and life.
          </p>
        </div>

        <div className="mt-8 flex justify-center">
          <div
            role="group"
            aria-label="Filter blog posts"
            className="flex w-full max-w-5xl flex-wrap justify-center gap-2"
          >
            {[
              { key: "all" as const, title: "All", count: dynamicPosts.length },
              { key: "featured" as const, title: "Featured", count: dynamicPosts.filter((post) => post.featured).length },
              ...categories.map((category) => ({
                key: `category:${category.key}` as const,
                title: category.title,
                count: category.count,
              })),
            ].map((category) => {
              const active = activeFilter === category.key;
              return (
                <button
                  key={category.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveFilter(category.key)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-royal text-white shadow-card"
                      : "bg-surface-canvas text-slate-500 hover:bg-slate-100 hover:text-royal-ink",
                  )}
                >
                  {category.title}
                  <span className={cn("text-[11px]", active ? "text-white/75" : "text-slate-400")}>
                    {category.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {dynamicPosts.length === 0 ? (
          <section className="mt-14 rounded-container border border-slate-200 bg-surface-canvas px-6 py-16 text-center">
            <h2 className="font-quicksand text-2xl font-semibold text-royal-ink">
              No published articles yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              Published articles from the newsroom will appear here.
            </p>
          </section>
        ) : filteredPosts.length === 0 ? (
          <section className="mt-14 rounded-container border border-slate-200 bg-surface-canvas px-6 py-16 text-center">
            <h2 className="font-quicksand text-2xl font-semibold text-royal-ink">
              No posts in this category
            </h2>
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              className="mt-4 text-sm font-semibold text-royal underline underline-offset-4"
            >
              View all articles
            </button>
          </section>
        ) : (
          <>
            {featuredPost && (
              <section className="mt-12">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Featured updates
                </h2>
                <div className="mt-4">
                  <FeaturedCard
                    duration={`${featuredPost.readingTime || 5}`}
                    cat={featuredPost.categories[0]?.title || "News"}
                    image={postImage(featuredPost)}
                    highlightText={featuredPost.excerpt}
                    title={featuredPost.title}
                    linkPath={`/blog/${featuredPost.slug}`}
                    authorName={featuredPost.author?.title}
                    publishedAt={featuredPost.publishedAt}
                    feature
                  />
                </div>
              </section>
            )}

            {latestPosts.length > 0 && (
              <section className="mt-12">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Latest updates
                </h2>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {latestPosts.map((post) => (
                    <Link
                      key={post._id}
                      href={`/blog/${post.slug}`}
                      className="group overflow-hidden rounded-container border border-slate-200 bg-white no-underline shadow-card transition-shadow hover:shadow-floating"
                    >
                      <div className="aspect-[1.5] overflow-hidden">{postImage(post)}</div>
                      <div className="p-5">
                        <p className="text-xs font-semibold uppercase tracking-wide text-royal">
                          {post.categories[0]?.title || "News"}
                        </p>
                        <h3 className="mt-2 font-quicksand text-lg font-semibold leading-snug text-royal-ink">
                          {post.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                          {post.excerpt}
                        </p>
                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-royal-ink">
                              {post.author?.title || "Five & Six Technologies"}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {post.readingTime || 5} min read · {formatPublishedDate(post.publishedAt)}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-semibold text-royal">
                            Read more →
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {activeFilter === "all" && categories.length > 0 && (
              <section className="mt-16 space-y-12 border-t border-slate-200 pt-12">
                {categories.map((category) => {
                  const categoryPosts = dynamicPosts.filter((post) =>
                    post.categories.some(
                      (item) =>
                        (item._id || item.slug || categorySlug(item.title)) === category.key,
                    ),
                  );
                  const visiblePosts = categoryPosts.slice(0, 3);

                  return (
                    <section key={category.key}>
                      <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <h2 className="font-quicksand text-2xl font-semibold text-royal-ink">
                            {category.title}
                          </h2>
                          <p className="mt-1 text-sm text-slate-500">
                            Ideas and updates about {category.title.toLowerCase()}.
                          </p>
                        </div>
                        <Link
                          href={`/blog/category/${category.slug}`}
                          className="text-sm font-semibold text-royal no-underline"
                        >
                          View more in this category ({category.count}) →
                        </Link>
                      </div>
                      <div className="mt-4 grid gap-5 md:grid-cols-3">
                        {visiblePosts.map((post) => (
                          <Link
                            key={post._id}
                            href={`/blog/${post.slug}`}
                            className="group overflow-hidden rounded-container border border-slate-200 bg-white no-underline shadow-card transition-shadow hover:shadow-floating"
                          >
                            <div className="aspect-[1.5] overflow-hidden">
                              {postImage(post)}
                            </div>
                            <div className="p-5">
                              <p className="text-xs font-semibold uppercase tracking-wide text-royal">
                                {post.categories[0]?.title || "News"}
                              </p>
                              <h3 className="mt-2 font-quicksand text-lg font-semibold leading-snug text-royal-ink">
                                {post.title}
                              </h3>
                              <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                                {post.excerpt}
                              </p>
                              <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-semibold text-royal-ink">
                                    {post.author?.title || "Five & Six Technologies"}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-500">
                                    {post.readingTime || 5} min read · {formatPublishedDate(post.publishedAt)}
                                  </p>
                                </div>
                                <span className="shrink-0 text-sm font-semibold text-royal">
                                  Read more →
                                </span>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
