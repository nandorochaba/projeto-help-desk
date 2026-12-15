"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Filter, HardDrive, Loader2, Plus, Search, X } from "lucide-react";
import { createEquipmentAction, updateEquipmentAction } from "@/app/actions/equipment";
import { EquipmentStatusBadge } from "@/components/ui/Badges";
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
  initialFilters,
}: InventoryWorkspaceProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(initialFilters.q);
  const [status, setStatus] = useState(initialFilters.status);
  const [department, setDepartment] = useState(initialFilters.department);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EquipmentItem | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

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
        setFormError(res.error ?? "Não foi possível salvar o equipamento.");
        return;
      }

      setFeedback(res.message ?? "Equipamento salvo com sucesso.");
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
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Inventário de TI
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {equipment.length}{" "}
            {equipment.length === 1 ? "equipamento encontrado" : "equipamentos encontrados"}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Cadastrar equipamento
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="rounded p-1 hover:bg-emerald-100"
            aria-label="Fechar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filtros */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyFilters({});
          }}
          className="grid gap-3 md:grid-cols-12"
        >
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por patrimônio, nome, marca, modelo, série ou responsável..."
              aria-label="Buscar equipamentos"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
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
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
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
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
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
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              <Filter className="h-3.5 w-3.5" />
              Buscar
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Limpar
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tabela de inventário */}
      <div className="rounded-xl border border-slate-200 bg-white">
        {equipment.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <HardDrive className="h-9 w-9 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-800">
              Nenhum equipamento encontrado
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Ajuste os filtros ou cadastre um novo equipamento no inventário.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="px-5 py-3">Patrimônio</th>
                  <th className="px-5 py-3">Equipamento</th>
                  <th className="px-5 py-3">Marca / Modelo</th>
                  <th className="px-5 py-3">Responsável</th>
                  <th className="px-5 py-3">Setor</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Cadastro</th>
                  <th className="px-5 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {equipment.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-slate-800">
                      {item.asset_tag}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {EQUIPMENT_TYPE_LABELS[item.type]}
                        {item.serial_number ? ` · S/N: ${item.serial_number}` : ""}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">
                      {item.brand} {item.model}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">
                      {item.assigned_profile?.full_name || item.assigned_user_name || "Sem vínculo"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">
                      {item.department}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <EquipmentStatusBadge status={item.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-slate-500 tabular-nums">
                      {formatDateBR(item.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-equipamento-titulo"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2
                  id="modal-equipamento-titulo"
                  className="text-lg font-semibold text-slate-900"
                >
                  {editing ? `Editar ${editing.asset_tag}` : "Cadastrar equipamento"}
                </h2>
                <p className="text-xs text-slate-500">
                  Mantenha patrimônio, vínculo de setor e status atualizados no banco.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditing(null);
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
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
                    className="mb-1 block text-xs font-medium text-slate-700"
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
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eq-type"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Tipo *
                  </label>
                  <select
                    id="eq-type"
                    name="type"
                    defaultValue={editing?.type ?? "notebook"}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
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
                <label htmlFor="eq-name" className="mb-1 block text-xs font-medium text-slate-700">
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
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="eq-brand"
                    className="mb-1 block text-xs font-medium text-slate-700"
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
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eq-model"
                    className="mb-1 block text-xs font-medium text-slate-700"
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
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eq-serial"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Nº de série
                  </label>
                  <input
                    id="eq-serial"
                    name="serial_number"
                    type="text"
                    defaultValue={editing?.serial_number ?? ""}
                    placeholder="Opcional"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="eq-department"
                    className="mb-1 block text-xs font-medium text-slate-700"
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
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="eq-status"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Status *
                  </label>
                  <select
                    id="eq-status"
                    name="status"
                    defaultValue={editing?.status ?? "ativo"}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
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
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Usuário cadastrado (opcional)
                  </label>
                  <select
                    id="eq-assigned-user-id"
                    name="assigned_user_id"
                    defaultValue={editing?.assigned_user_id ?? ""}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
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
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Nome do responsável (opcional)
                  </label>
                  <input
                    id="eq-assigned-user-name"
                    name="assigned_user_name"
                    type="text"
                    defaultValue={editing?.assigned_user_name ?? ""}
                    placeholder="Preenchido automaticamente ou livre"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="eq-notes" className="mb-1 block text-xs font-medium text-slate-700">
                  Observações
                </label>
                <textarea
                  id="eq-notes"
                  name="notes"
                  rows={2}
                  defaultValue={editing?.notes ?? ""}
                  placeholder="Especificações técnicas, localização ou histórico de manutenção..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setEditing(null);
                  }}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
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
