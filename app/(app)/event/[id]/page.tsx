import { EventPreview } from "@/components/events/EventPreview";

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EventPreview id={id} />;
}
