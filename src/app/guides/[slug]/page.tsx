import { notFound } from "next/navigation";
import { guides } from "@/data/knowledge";
import { GuideDetail } from "@/features/knowledge/symptom-detail";
export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return {
    title:
      guides.find((guide) => guide.slug === slug)?.title ??
      "Không tìm thấy hướng dẫn",
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) notFound();
  return <GuideDetail guide={guide} />;
}
