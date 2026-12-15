import { InventoryWorkspace } from "@/components/inventory/InventoryWorkspace";
import { listEquipment, listProfiles } from "@/lib/data/queries";
import { EQUIPMENT_STATUSES, type EquipmentStatus } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function InventarioPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; setor?: string; q?: string }>;
}) {
  const params = await searchParams;

  const validStatus: EquipmentStatus | "todos" = EQUIPMENT_STATUSES.includes(
    params.status as EquipmentStatus
  )
    ? (params.status as EquipmentStatus)
    : "todos";

  const department = params.setor?.trim() || "todos";
  const query = params.q?.trim() || "";

  const [filteredEquipment, allEquipment, profiles] = await Promise.all([
    listEquipment({ status: validStatus, department, q: query }),
    listEquipment(),
    listProfiles(),
  ]);

  const departments = Array.from(new Set(allEquipment.map((item) => item.department))).sort(
    (a, b) => a.localeCompare(b, "pt-BR")
  );

  const summary = {
    total: allEquipment.length,
    active: allEquipment.filter((e) => e.status === "ativo").length,
    maintenance: allEquipment.filter((e) => e.status === "em_manutencao").length,
    stock: allEquipment.filter((e) => e.status === "estoque").length,
  };

  return (
    <InventoryWorkspace
      key={`${validStatus}|${department}|${query}`}
      equipment={filteredEquipment}
      profiles={profiles}
      departments={departments}
      summary={summary}
      initialFilters={{ status: validStatus, department, q: query }}
    />
  );
}
