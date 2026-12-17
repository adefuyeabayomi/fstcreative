import { getDynamicCategory } from "@/lib/services";
import { widthControlClass } from "@/styles/widthControl";
import { BlogPostCard } from "@/components/BlogCard/BlogCardMain";

export default async function DynamicBlogCategoryPage({ params }: { params: { slug: string } }) {
  const posts = await getDynamicCategory(params.slug);
  return <main className="bg-white pb-20"><div className={widthControlClass}><div className="pt-14"><p className="text-sm font-semibold uppercase tracking-[0.14em] text-royal">Category</p><h1 className="mt-3 font-quicksand text-4xl font-semibold text-royal-ink">{posts[0]?.categories.find((item) => item.slug === params.slug)?.title || params.slug}</h1><div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{posts.map((post) => <BlogPostCard key={post._id} post={post} />)}</div></div></div></main>;
}
