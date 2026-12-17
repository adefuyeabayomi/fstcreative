import Page from "@/views/Blog";
import { getDynamicPosts, type DynamicBlogPost } from "@/lib/services";

export const metadata = {
  title: "Blog",
};

export default async function Route() {
  const posts: DynamicBlogPost[] = await getDynamicPosts();
  return <Page dynamicPosts={posts} />;
}
