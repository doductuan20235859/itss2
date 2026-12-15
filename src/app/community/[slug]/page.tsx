import { demoPosts } from "@/data/community";
import { PostDetail } from "@/features/community/post-detail";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return {
    title:
      demoPosts.find((post) => post.slug === slug)?.title ??
      "Câu chuyện cộng đồng",
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PostDetail slug={slug} />;
}
