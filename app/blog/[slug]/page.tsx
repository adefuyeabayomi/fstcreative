import { notFound } from "next/navigation";
import { getDynamicPost } from "@/lib/sanityBlog";
import { DynamicBlogSections } from "@/components/DynamicBlog/DynamicBlogSections";
import { widthControlClass } from "@/styles/widthControl";

export default async function DynamicBlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getDynamicPost(params.slug);
  if (!post) notFound();
  return <main className="bg-white pb-20"><div className={`${widthControlClass} max-w-4xl`}>
    <article className="pt-14">
      <div className="flex flex-wrap gap-2">{post.categories.map((category) => <span key={category._id} className="rounded-pill bg-royal/5 px-3 py-1 text-xs font-semibold text-royal">{category.title}</span>)}</div>
      <h1 className="mt-5 font-quicksand text-4xl font-semibold leading-tight text-royal-ink sm:text-5xl">{post.title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">{post.excerpt}</p>
      <p className="mt-5 text-sm text-slate-500">{post.author?.title || "Five & Six Technologies"} · {post.readingTime || 5} min read</p>
      {post.featuredImage?.url && <img src={post.featuredImage.url} alt={post.featuredImage.alt || ""} className="mt-8 max-h-[520px] w-full rounded-container object-cover" />}
      <div className="mx-auto mt-10 max-w-3xl"><DynamicBlogSections sections={post.sections || []} /></div>
    </article>
  </div></main>;
}
