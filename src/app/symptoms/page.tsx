import { Suspense } from "react";
import { KnowledgeBrowser } from "@/features/knowledge/knowledge-browser";
export const metadata = { title: "Tra cứu triệu chứng" };
export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton-card" />}>
      <KnowledgeBrowser />
    </Suspense>
  );
}
