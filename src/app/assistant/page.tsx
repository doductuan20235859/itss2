import type { Metadata } from "next";
import { Suspense } from "react";
import { AssistantPage } from "@/features/chat/assistant-page";

export const metadata: Metadata = { title: "Trợ lý AI" };
export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton-card" />}>
      <AssistantPage />
    </Suspense>
  );
}
