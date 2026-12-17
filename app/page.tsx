import Page from "@/views/Home";
import { getDynamicPosts, type DynamicBlogPost } from "@/lib/services";

export default async function Route() {
  let posts: DynamicBlogPost[] = [];
  try {
    posts = await getDynamicPosts();
  } catch {
    // Keep the homepage available if Sanity is temporarily unavailable.
  }

  return <Page initialBlogPosts={posts} />;
}
