import Link from "next/link";
import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronCircleRight } from "@fortawesome/free-solid-svg-icons/faChevronCircleRight";
import avatar from "../../assets/images/avatar.png";
import { cn } from "@/lib/cn";
import type { DynamicBlogPost } from "@/lib/services";

export interface BlogCardProp {
  title: string;
  linkPath: string;
  highlightText: string;
  img: React.JSX.Element;
}

const BlogCardMain = ({
  title,
  linkPath,
  highlightText,
  img,
}: BlogCardProp) => {
  return (
    <div className="overflow-hidden rounded-container border border-white/70 bg-white shadow-card">
      <div className="overflow-hidden rounded-card [&_img]:h-full [&_img]:w-full [&_img]:object-cover">
        {img}
      </div>
      <div className="p-5">
        <h6 className="font-quicksand text-base font-semibold text-royal-ink">
          {title}
        </h6>
        <p className="mt-2 text-sm leading-6 text-slate-600">{highlightText}</p>
        <Link
          href={linkPath}
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-royal no-underline transition-colors hover:text-royal-dark"
        >
          Read more
          <FontAwesomeIcon icon={faChevronCircleRight} className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};

interface BCardProps {
  feature: boolean;
  linkPath: string;
  title: string;
  highlightText: string;
  image: React.JSX.Element;
  cat: string;
  duration: string;
  authorName?: string;
  publishedAt?: string;
}

export function formatPublishedDate(value?: string) {
  if (!value) return "Recently published";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently published";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export const FeaturedCard = ({
  feature,
  title,
  linkPath,
  highlightText,
  image,
  cat,
  duration,
  authorName = "Five & Six Technologies",
  publishedAt,
}: BCardProps) => {
  return (
    <article
      className={cn(
        "overflow-hidden rounded-container border border-white/70 bg-white shadow-card transition-shadow hover:shadow-floating",
        feature ? "p-5" : "p-4",
      )}
    >
      <div
        className={cn(
          "grid gap-5",
          feature ? "lg:grid-cols-2" : "grid-cols-1",
        )}
      >
        <div className="overflow-hidden rounded-card [&_img]:h-full [&_img]:w-full [&_img]:object-cover">
          {image}
        </div>

        <div className="flex flex-col justify-center">
          <Link href={linkPath} className="no-underline">
            <div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wide">
              <span className="text-royal">{feature ? "Featured" : cat}</span>
              <span className="text-slate-400">{duration} min read</span>
            </div>

            <h6 className="mt-3 font-quicksand text-lg font-semibold leading-snug text-royal-ink">
              {title}
            </h6>

            <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
              {highlightText}
            </p>
          </Link>

          <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <div className="flex min-w-0 items-center gap-3">
            <img
              src={avatar.src}
              alt={authorName}
              className="h-11 w-11 rounded-full object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-royal-ink">{authorName}</p>
              <p className="text-xs text-slate-500">{formatPublishedDate(publishedAt)}</p>
            </div>
            </div>
            <Link
              href={linkPath}
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-royal no-underline transition-colors hover:text-royal-dark"
            >
              Read more
              <FontAwesomeIcon icon={faChevronCircleRight} className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

export function BlogPostCard({ post }: { post: DynamicBlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-container border border-slate-200 bg-white no-underline shadow-card transition-shadow hover:shadow-floating"
    >
      <div className="aspect-[1.5] overflow-hidden bg-surface-canvas">
        {post.featuredImage?.url ? (
          <img
            src={post.featuredImage.url}
            alt={post.featuredImage.alt || post.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-ink-subdued">
            Five &amp; Six Technologies
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-royal">
          {post.categories[0]?.title || "News"}
        </p>
        <h3 className="mt-2 font-quicksand text-lg font-semibold leading-snug text-royal-ink">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{post.excerpt}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-royal-ink">
              {post.author?.title || "Five & Six Technologies"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {post.readingTime || 5} min read · {formatPublishedDate(post.publishedAt)}
            </p>
          </div>
          <span className="shrink-0 text-sm font-semibold text-royal">Read more →</span>
        </div>
      </div>
    </Link>
  );
}

export const Placeholder = () => <div className="h-24 rounded-card bg-surface-secondary" />;

export default BlogCardMain;
