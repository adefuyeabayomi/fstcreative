import Link from "next/link";
import { getDynamicCategory } from "@/lib/sanityBlog";
import { widthControlClass } from "@/styles/widthControl";

export default async function DynamicBlogCategoryPage({ params }: { params: { slug: string } }) {
  const posts = await getDynamicCategory(params.slug);
  return <main className="bg-white pb-20"><div className={widthControlClass}><div className="pt-14"><p className="text-sm font-semibold uppercase tracking-[0.14em] text-royal">Category</p><h1 className="mt-3 font-quicksand text-4xl font-semibold text-royal-ink">{posts[0]?.categories.find((item) => item.slug === params.slug)?.title || params.slug}</h1><div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{posts.map((post) => <Link key={post._id} href={`/blog/${post.slug}`} className="overflow-hidden rounded-container border border-slate-200 bg-white no-underline shadow-card"><>{post.featuredImage?.url && <img src={post.featuredImage.url} alt={post.featuredImage.alt || ""} className="aspect-video w-full object-cover" />}<div className="p-5"><h2 className="font-quicksand text-lg font-semibold text-royal-ink">{post.title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{post.excerpt}</p></div></></Link>)}</div></div></div></main>;
}
