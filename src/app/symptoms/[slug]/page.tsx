import { notFound } from "next/navigation";
import { symptoms } from "@/data/knowledge";
import { SymptomDetail } from "@/features/knowledge/symptom-detail";
export function generateStaticParams() {
  return symptoms.map((symptom) => ({ slug: symptom.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const symptom = symptoms.find((item) => item.slug === slug);
  return {
    title: symptom?.title ?? "Không tìm thấy triệu chứng",
    description: symptom?.summary,
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const symptom = symptoms.find((item) => item.slug === slug);
  if (!symptom) notFound();
  return <SymptomDetail symptom={symptom} />;
}
