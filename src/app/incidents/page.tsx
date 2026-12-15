import { Suspense } from "react";
import { IncidentsPage } from "@/features/incidents/incident-pages";
export const metadata = { title: "Sự cố của tôi" };
export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton-card" />}>
      <IncidentsPage />
    </Suspense>
  );
}
