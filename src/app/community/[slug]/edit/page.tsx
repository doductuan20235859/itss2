import { PostEditor } from "@/features/community/post-editor";
export const metadata = { title: "Chỉnh sửa bài chia sẻ" };
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PostEditor slug={slug} />;
}
