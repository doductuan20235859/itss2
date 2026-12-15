import { Suspense } from "react";
import { CommunityBrowser } from "@/features/community/community-browser";
export const metadata = { title: "Cộng đồng chia sẻ" };
export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton-card" />}>
      <CommunityBrowser />
    </Suspense>
  );
}
