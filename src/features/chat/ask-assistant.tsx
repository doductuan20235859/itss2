"use client";
import Link from "next/link";
import { Bot } from "lucide-react";
import type { ChatContext } from "@/lib/chat-contract";

export function AskAssistant({ context }: { context: ChatContext }) {
  return (
    <Link
      className="button button-secondary ask-assistant"
      href={`/assistant?kind=${context.kind}&id=${encodeURIComponent(context.id)}`}
    >
      <Bot size={18} />
      Hỏi Trợ lý AI về mục này
    </Link>
  );
}
