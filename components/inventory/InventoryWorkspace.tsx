"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Edit3,
  Filter,
  HardDrive,
  Loader2,
  Package,
  Plus,
  Search,
  Wrench,
  X,
} from "lucide-react";
import { createEquipmentAction, updateEquipmentAction } from "@/app/actions/equipment";
import { EquipmentStatusBadge } from "@/components/ui/Badges";
import { useToast } from "@/components/ui/ToastProvider";
import { formatDateBR } from "@/lib/metrics";
import {
  EQUIPMENT_STATUSES,
  EQUIPMENT_STATUS_LABELS,
  EQUIPMENT_TYPES,
  EQUIPMENT_TYPE_LABELS,
  type EquipmentItem,
  type Profile,
} from "@/types/domain";

interface InventoryWorkspaceProps {
  equipment: EquipmentItem[];
  profiles: Profile[];
  departments: string[];
  summary: {
    total: number;
    active: number;
    maintenance: number;
    stock: number;
  };
  initialFilters: {
    status: string;
    department: string;
    q: string;
  };
}

export function InventoryWorkspace({
  equipment,
  profiles,
  departments,
  summary,
  initialFilters,
}: InventoryWorkspaceProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(initialFilters.q);
  const [status, setStatus] = useState(initialFilters.status);
  const [department, setDepartment] = useState(initialFilters.department);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EquipmentItem | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setModalOpen(false);
        setEditing(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  function applyFilters(next: { q?: string; status?: string; department?: string }) {
    const nextQ = next.q !== undefined ? next.q : query;
    const nextStatus = next.status !== undefined ? next.status : status;
    const nextDept = next.department !== undefined ? next.department : department;

    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextStatus && nextStatus !== "todos") params.set("status", nextStatus);
    if (nextDept && nextDept !== "todos") params.set("setor", nextDept);

    const qs = params.toString();
    router.push(qs ? `/inventario?${qs}` : "/inventario");
  }

  function clearFilters() {
    setQuery("");
    setStatus("todos");
    setDepartment("todos");
    router.push("/inventario");
  }

  function openCreate() {
    setEditing(null);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(item: EquipmentItem) {
    setEditing(item);
    setFormError(null);
    setModalOpen(true);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = editing
        ? await updateEquipmentAction(formData)
        : await createEquipmentAction(formData);

      if (!res.ok) {
        const err = res.error ?? "Não foi possível salvar o equipamento.";
        setFormError(err);
        showToast(err, "error");
        return;
      }

      showToast(res.message ?? "Equipamento salvo com sucesso.", "success");
      setModalOpen(false);
      setEditing(null);
      router.refresh();
    });
  }

  const hasFilters =
    Boolean(initialFilters.q) ||
    initialFilters.status !== "todos" ||
    initialFilters.department !== "todos";

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-[#111827] sm:text-[28px]">
            Inventário de TI
          </h1>
          <p className="mt-1 text-[13.5px] text-[#64748B]">
            Controle de equipamentos vinculados a setores e colaboradores ({equipment.length}{" "}
            {equipment.length === 1 ? "exibido" : "exibidos"}).
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 text-[13.5px] font-medium text-white shadow-[0_4px_12px_-3px_rgba(37,99,235,0.45)] transition-colors hover:bg-[#1D4ED8]"
        >
          <Plus className="h-4 w-4" />
          Cadastrar equipamento
        </button>
      </div>

      {/* Cards resumo do parque */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Resumo do inventário">
        <div className="saas-card flex items-center gap-3.5 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white">
            <HardDrive className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Total de Ativos</p>
            <p className="mt-0.5 text-2xl font-bold text-[#111827] tabular-nums">
              {summary.total}
            </p>
          </div>
        </div>

        <div className="saas-card flex items-center gap-3.5 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Em Operação</p>
            <p className="mt-0.5 text-2xl font-bold text-[#111827] tabular-nums">
              {summary.active}
            </p>
          </div>
        </div>

        <div className="saas-card flex items-center gap-3.5 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-white">
            <Wrench className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Em Manutenção</p>
            <p className="mt-0.5 text-2xl font-bold text-[#111827] tabular-nums">
              {summary.maintenance}
            </p>
          </div>
        </div>

        <div className="saas-card flex items-center gap-3.5 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#9333EA] text-white">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Em Estoque</p>
            <p className="mt-0.5 text-2xl font-bold text-[#111827] tabular-nums">
              {summary.stock}
            </p>
          </div>
        </div>
      </section>

      {/* Filtros */}
      <div className="saas-card p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyFilters({});
          }}
          className="grid gap-3 md:grid-cols-12"
        >
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por patrimônio, nome, marca, modelo, série ou responsável..."
              aria-label="Buscar equipamentos"
              className="h-10 w-full rounded-lg border border-[#D8E0EB] bg-white pl-10 pr-3 text-[13.5px] text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                applyFilters({ status: e.target.value });
              }}
              aria-label="Filtrar por status do equipamento"
              className="h-10 w-full rounded-lg border border-[#D8E0EB] bg-white px-3 text-[13.5px] text-[#334155] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            >
              <option value="todos">Status: Todos</option>
              {EQUIPMENT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {EQUIPMENT_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                applyFilters({ department: e.target.value });
              }}
              aria-label="Filtrar por setor"
              className="h-10 w-full rounded-lg border border-[#D8E0EB] bg-white px-3 text-[13.5px] text-[#334155] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            >
              <option value="todos">Setor: Todos</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 md:col-span-2">
            <button
              type="submit"
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#111827] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#1E293B]"
            >
              <Filter className="h-3.5 w-3.5" />
              Buscar
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#D8E0EB] bg-white px-2.5 text-xs font-medium text-[#475569] hover:bg-[#F5F7FB]"
                aria-label="Limpar filtros"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tabela de inventário */}
      <div className="saas-card overflow-hidden">
        {equipment.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F7FB] text-[#94A3B8]">
              <HardDrive className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#111827]">
              Nenhum equipamento encontrado
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Ajuste os filtros ou cadastre um novo equipamento no inventário.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5EAF1] bg-[#F8FAFC] text-[12px] font-semibold text-[#64748B]">
                  <th className="px-5 py-3">Patrimônio</th>
                  <th className="px-4 py-3">Equipamento</th>
                  <th className="px-4 py-3">Marca / Modelo</th>
                  <th className="px-4 py-3">Responsável</th>
                  <th className="px-4 py-3">Setor</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Cadastro</th>
                  <th className="px-5 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-[13.5px]">
                {equipment.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-[#F8FAFC]">
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[13px] font-semibold text-[#111827]">
                      {item.asset_tag}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#111827]">{item.name}</p>
                      <p className="mt-0.5 text-[12px] text-[#64748B]">
                        {EQUIPMENT_TYPE_LABELS[item.type]}
                        {item.serial_number ? ` · S/N: ${item.serial_number}` : ""}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#334155]">
                      {item.brand} {item.model}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#475569]">
                      {item.assigned_profile?.full_name ||
                        item.assigned_user_name || (
                          <span className="text-[#94A3B8]">Sem vínculo</span>
                        )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#475569]">
                      {item.department}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <EquipmentStatusBadge status={item.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[12.5px] text-[#64748B] tabular-nums">
                      {formatDateBR(item.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E0EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Cadastrar / Editar equipamento */}
      {modalOpen && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#101522]/55 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-equipamento-titulo"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setModalOpen(false);
              setEditing(null);
            }
          }}
        >
          <div className="animate-scale-in max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E5EAF1] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5EAF1] px-6 py-4">
              <div>
                <h2
                  id="modal-equipamento-titulo"
                  className="text-lg font-semibold text-[#111827]"
                >
                  {editing ? `Editar ${editing.asset_tag}` : "Cadastrar equipamento"}
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Mantenha patrimônio, vínculo de setor e status atualizados no banco.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditing(null);
                }}
                className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F5F7FB] hover:text-[#111827]"
                aria-label="Fechar modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              key={editing?.id ?? "new"}
              onSubmit={handleSubmit}
              className="space-y-4 p-6"
            >
              {editing && <input type="hidden" name="id" value={editing.id} />}

              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {formError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="eq-asset-tag"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Patrimônio / ID *
                  </label>
                  <input
                    id="eq-asset-tag"
                    name="asset_tag"
                    type="text"
                    required
                    minLength={3}
                    defaultValue={editing?.asset_tag ?? ""}
                    placeholder="Ex.: PAT-1011"
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 font-mono text-sm uppercase text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eq-type"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Tipo *
                  </label>
                  <select
                    id="eq-type"
                    name="type"
                    defaultValue={editing?.type ?? "notebook"}
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3 py-2.5 text-sm text-[#334155] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  >
                    {EQUIPMENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {EQUIPMENT_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="eq-name"
                  className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                >
                  Nome do equipamento *
                </label>
                <input
                  id="eq-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  defaultValue={editing?.name ?? ""}
                  placeholder="Ex.: Notebook Comercial 02"
                  className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="eq-brand"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Marca *
                  </label>
                  <input
                    id="eq-brand"
                    name="brand"
                    type="text"
                    required
                    defaultValue={editing?.brand ?? ""}
                    placeholder="Dell, Lenovo..."
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eq-model"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Modelo *
                  </label>
                  <input
                    id="eq-model"
                    name="model"
                    type="text"
                    required
                    defaultValue={editing?.model ?? ""}
                    placeholder="Latitude 5440"
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eq-serial"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Nº de série
                  </label>
                  <input
                    id="eq-serial"
                    name="serial_number"
                    type="text"
                    defaultValue={editing?.serial_number ?? ""}
                    placeholder="Opcional"
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="eq-department"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Setor *
                  </label>
                  <input
                    id="eq-department"
                    name="department"
                    type="text"
                    required
                    minLength={2}
                    defaultValue={editing?.department ?? ""}
                    placeholder="Financeiro, TI, Comercial, RH..."
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eq-status"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Status *
                  </label>
                  <select
                    id="eq-status"
                    name="status"
                    defaultValue={editing?.status ?? "ativo"}
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3 py-2.5 text-sm text-[#334155] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  >
                    {EQUIPMENT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {EQUIPMENT_STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="eq-assigned-user-id"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Usuário cadastrado (opcional)
                  </label>
                  <select
                    id="eq-assigned-user-id"
                    name="assigned_user_id"
                    defaultValue={editing?.assigned_user_id ?? ""}
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3 py-2.5 text-sm text-[#334155] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  >
                    <option value="">Sem usuário vinculado</option>
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.full_name} ({p.department})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="eq-assigned-user-name"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Nome do responsável (opcional)
                  </label>
                  <input
                    id="eq-assigned-user-name"
                    name="assigned_user_name"
                    type="text"
                    defaultValue={editing?.assigned_user_name ?? ""}
                    placeholder="Preenchido automaticamente ou livre"
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="eq-notes"
                  className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                >
                  Observações
                </label>
                <textarea
                  id="eq-notes"
                  name="notes"
                  rows={2}
                  defaultValue={editing?.notes ?? ""}
                  placeholder="Especificações técnicas, localização ou histórico de manutenção..."
                  className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#E5EAF1] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setEditing(null);
                  }}
                  className="rounded-lg border border-[#D8E0EB] bg-white px-4 py-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#F5F7FB]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                >
                  {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isPending
                    ? "Salvando..."
                    : editing
                      ? "Salvar alterações"
                      : "Cadastrar equipamento"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
