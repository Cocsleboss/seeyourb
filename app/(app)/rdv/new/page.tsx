import { RdvForm } from "@/components/rdv/RdvForm";

export default async function NewRdvPage({ searchParams }: { searchParams: Promise<{ contact?: string; vis?: string }> }) {
  const params = await searchParams;
  return <RdvForm contactId={params.contact} visibility={params.vis} />;
}
