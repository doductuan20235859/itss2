import type { Metadata } from "next";
import { AssistantPage } from "@/features/chat/assistant-page";

export const metadata: Metadata = { title: "Trợ lý AI" };
export default function Page() {
  return <AssistantPage />;
}
