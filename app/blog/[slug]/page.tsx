import { notFound } from "next/navigation";
import Link from "next/link";
import { getDynamicCategory, getDynamicPost, getDynamicPosts } from "@/lib/services";
import { DynamicBlogSections } from "@/components/DynamicBlog/DynamicBlogSections";
import { widthControlClass } from "@/styles/widthControl";

export default async function DynamicBlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getDynamicPost(params.slug);
  if (!post) notFound();

  const category = post.categories[0];
  let relatedPosts = category?.slug
    ? await getDynamicCategory(category.slug)
    : await getDynamicPosts();
  relatedPosts = relatedPosts
    .filter((relatedPost) => relatedPost._id !== post._id)
    .slice(0, 3);

  return <main className="bg-white pb-20"><div className={`${widthControlClass} max-w-4xl`}>
    <article className="pt-14">
      <div className="flex flex-wrap gap-2">{post.categories.map((category) => <span key={category._id} className="rounded-pill bg-royal/5 px-3 py-1 text-xs font-semibold text-royal">{category.title}</span>)}</div>
      <h1 className="mt-5 font-quicksand text-4xl font-semibold leading-tight text-royal-ink sm:text-5xl">{post.title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">{post.excerpt}</p>
      <p className="mt-5 text-sm text-slate-500">{post.author?.title || "Five & Six Technologies"} · {post.readingTime || 5} min read</p>
      {post.featuredImage?.url && <img src={post.featuredImage.url} alt={post.featuredImage.alt || ""} className="mt-8 max-h-[520px] w-full rounded-container object-cover" />}
       <div className="mx-auto mt-10 max-w-3xl"><DynamicBlogSections sections={post.sections || []} /></div>

       {relatedPosts.length > 0 && (
         <section className="mx-auto mt-16 max-w-3xl border-t border-slate-200 pt-10" aria-labelledby="related-posts-heading">
           <div className="flex items-end justify-between gap-4">
             <div>
               <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal">Keep reading</p>
               <h2 id="related-posts-heading" className="mt-2 font-quicksand text-2xl font-semibold text-royal-ink">
                 Read more from {category?.title || "this category"}
               </h2>
             </div>
           </div>
           <div className="mt-6 grid gap-5 md:grid-cols-3">
             {relatedPosts.map((relatedPost) => (
               <Link
                 key={relatedPost._id}
                 href={`/blog/${relatedPost.slug}`}
                 className="group overflow-hidden rounded-container border border-slate-200 bg-white no-underline shadow-card transition-shadow hover:shadow-floating"
               >
                 <div className="aspect-[1.5] overflow-hidden bg-surface-canvas">
                   {relatedPost.featuredImage?.url ? (
                     <img
                       src={relatedPost.featuredImage.url}
                       alt={relatedPost.featuredImage.alt || ""}
                       className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                     />
                   ) : (
                     <div className="flex h-full items-center justify-center text-xs text-slate-500">Five &amp; Six Technologies</div>
                   )}
                 </div>
                 <div className="p-4">
                   <p className="text-xs font-semibold uppercase tracking-wide text-royal">
                     {relatedPost.readingTime || 5} min read
                   </p>
                   <h3 className="mt-2 font-quicksand text-base font-semibold leading-snug text-royal-ink">
                     {relatedPost.title}
                   </h3>
                   <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{relatedPost.excerpt}</p>
                   <span className="mt-4 inline-flex text-sm font-semibold text-royal">Read more →</span>
                 </div>
               </Link>
             ))}
           </div>
         </section>
       )}
     </article>
  </div></main>;
}
