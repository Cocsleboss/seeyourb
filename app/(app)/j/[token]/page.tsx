import { JoinLink } from "@/components/events/JoinLink";

export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <JoinLink token={token} />;
}
