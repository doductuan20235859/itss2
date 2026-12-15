import { IncidentDetailPage } from "@/features/incidents/incident-pages";
export const metadata = { title: "Ghi chép sự cố" };
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <IncidentDetailPage id={id} />;
}
