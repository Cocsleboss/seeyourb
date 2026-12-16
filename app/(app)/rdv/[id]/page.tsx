import { RdvDetail } from "@/components/rdv/RdvDetail";

export default async function RdvPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ share?: string }> }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  return <RdvDetail id={id} openShare={query.share === "1"} />;
}
