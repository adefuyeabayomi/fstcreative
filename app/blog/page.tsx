import Page from "@/views/Blog";
import { getDynamicPosts } from "@/lib/sanityBlog";
import type { DynamicBlogPost } from "@/lib/sanityBlog";

export const metadata = {
  title: "Blog",
};

export default async function Route() {
  let posts: DynamicBlogPost[] = [];
  try {
    posts = await getDynamicPosts();
  } catch {
    // The static blog remains available if Sanity is temporarily unavailable.
  }
  return <Page dynamicPosts={posts} />;
}
