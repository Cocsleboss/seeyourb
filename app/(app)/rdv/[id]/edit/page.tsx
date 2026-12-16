import { RdvForm } from "@/components/rdv/RdvForm";

export default async function EditRdvPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RdvForm id={id} />;
}
