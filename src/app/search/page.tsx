import { Suspense } from "react";
import { SearchPage } from "@/features/search/search-page";
export const metadata = { title: "Tìm kiếm" };
export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton-card" />}>
      <SearchPage />
    </Suspense>
  );
}
