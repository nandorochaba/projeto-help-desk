import { notFound } from "next/navigation";
import { TicketDetailClient } from "@/components/tickets/TicketDetailClient";
import { getTicketDetail, listEquipment, listProfiles } from "@/lib/data/queries";

export const dynamic = "force-dynamic";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ChamadoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!UUID_REGEX.test(id)) {
    notFound();
  }

  const [detail, profiles, equipment] = await Promise.all([
    getTicketDetail(id),
    listProfiles(),
    listEquipment(),
  ]);

  if (!detail) {
    notFound();
  }

  return (
    <TicketDetailClient
      ticket={detail.ticket}
      comments={detail.comments}
      events={detail.events}
      profiles={profiles}
      equipment={equipment}
    />
  );
}
