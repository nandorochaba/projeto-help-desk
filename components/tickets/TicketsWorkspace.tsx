"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Filter, Loader2, Plus, Search, Ticket, X } from "lucide-react";
import { createTicketAction } from "@/app/actions/tickets";
import {
  TicketCategoryBadge,
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/components/ui/Badges";
import { formatDateTimeBR } from "@/lib/metrics";
import {
  TICKET_CATEGORIES,
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITIES,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUSES,
  TICKET_STATUS_LABELS,
  type EquipmentItem,
  type Profile,
  type TicketPriority,
  type TicketStatus,
  type TicketSummary,
} from "@/types/domain";

interface TicketsWorkspaceProps {
  tickets: TicketSummary[];
  profiles: Profile[];
  equipment: EquipmentItem[];
  initialFilters: {
    status: string;
    priority: string;
    q: string;
  };
  openModalOnMount?: boolean;
}

export function TicketsWorkspace({
  tickets,
  profiles,
  equipment,
  initialFilters,
  openModalOnMount = false,
}: TicketsWorkspaceProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(initialFilters.q);
  const [status, setStatus] = useState(initialFilters.status);
  const [priority, setPriority] = useState(initialFilters.priority);

  const [modalOpen, setModalOpen] = useState(openModalOnMount);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  function applyFilters(next: { q?: string; status?: string; priority?: string }) {
    const nextQ = next.q !== undefined ? next.q : query;
    const nextStatus = next.status !== undefined ? next.status : status;
    const nextPriority = next.priority !== undefined ? next.priority : priority;

    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextStatus && nextStatus !== "todos") params.set("status", nextStatus);
    if (nextPriority && nextPriority !== "todas") params.set("prioridade", nextPriority);

    const qs = params.toString();
    router.push(qs ? `/chamados?${qs}` : "/chamados");
  }

  function handleClearFilters() {
    setQuery("");
    setStatus("todos");
    setPriority("todas");
    router.push("/chamados");
  }

  function handleCreateSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const formEl = e.currentTarget;
    const formData = new FormData(formEl);

    startTransition(async () => {
      const res = await createTicketAction(formData);
      if (!res.ok) {
        setFormError(res.error ?? "Não foi possível abrir o chamado.");
        return;
      }
      setFeedback(res.message ?? "Chamado aberto com sucesso.");
      setModalOpen(false);
      formEl.reset();
      router.refresh();
    });
  }

  const hasActiveFilters =
    Boolean(initialFilters.q) ||
    initialFilters.status !== "todos" ||
    initialFilters.priority !== "todas";

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Chamados</h1>
          <p className="mt-1 text-sm text-slate-600">
            {tickets.length} {tickets.length === 1 ? "registro encontrado" : "registros encontrados"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Novo chamado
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

      {/* Barra de busca e filtros */}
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
              placeholder="Buscar por título ou código (ex.: HD-1001)..."
              aria-label="Buscar chamados"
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
              aria-label="Filtrar por status"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="todos">Status: Todos</option>
              {TICKET_STATUSES.map((st: TicketStatus) => (
                <option key={st} value={st}>
                  {TICKET_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                applyFilters({ priority: e.target.value });
              }}
              aria-label="Filtrar por prioridade"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="todas">Prioridade: Todas</option>
              {TICKET_PRIORITIES.map((pr: TicketPriority) => (
                <option key={pr} value={pr}>
                  {TICKET_PRIORITY_LABELS[pr]}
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
              Filtrar
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                title="Limpar filtros"
              >
                Limpar
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tabela de chamados */}
      <div className="rounded-xl border border-slate-200 bg-white">
        {tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <Ticket className="h-9 w-9 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-800">
              Nenhum chamado corresponde aos filtros aplicados
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Ajuste a busca ou abra um novo chamado de suporte.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Título e solicitante</th>
                  <th className="px-3.5 py-3">Categoria</th>
                  <th className="px-3.5 py-3">Prioridade</th>
                  <th className="px-3.5 py-3">Status</th>
                  <th className="px-3.5 py-3">Responsável</th>
                  <th className="px-4 py-3">Atualizado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-blue-700">
                      <Link href={`/chamados/${ticket.id}`} className="hover:underline">
                        {ticket.code}
                      </Link>
                    </td>
                    <td className="max-w-xs px-4 py-3.5">
                      <Link
                        href={`/chamados/${ticket.id}`}
                        className="block truncate font-medium text-slate-900 hover:text-blue-600"
                      >
                        {ticket.title}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        Solicitante: {ticket.requester?.full_name ?? "—"}
                        {ticket.equipment ? ` · Ativo ${ticket.equipment.asset_tag}` : ""}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3.5">
                      <TicketCategoryBadge category={ticket.category} />
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3.5">
                      <TicketPriorityBadge priority={ticket.priority} />
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3.5">
                      <TicketStatusBadge status={ticket.status} />
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3.5 text-slate-600">
                      {ticket.assignee?.full_name ?? "Não atribuído"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-500 tabular-nums">
                      {formatDateTimeBR(ticket.updated_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Novo chamado */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-novo-chamado-titulo"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2
                  id="modal-novo-chamado-titulo"
                  className="text-lg font-semibold text-slate-900"
                >
                  Abrir novo chamado
                </h2>
                <p className="text-xs text-slate-500">
                  Descreva o incidente ou solicitação para registro imediato na fila.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Fechar modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 p-6">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="ticket-title"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Título *
                </label>
                <input
                  id="ticket-title"
                  name="title"
                  type="text"
                  required
                  minLength={4}
                  maxLength={160}
                  placeholder="Ex.: Falha de conexão na impressora do comercial"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ticket-category"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Categoria *
                  </label>
                  <select
                    id="ticket-category"
                    name="category"
                    defaultValue="software"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
                  >
                    {TICKET_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {TICKET_CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ticket-priority"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Prioridade *
                  </label>
                  <select
                    id="ticket-priority"
                    name="priority"
                    defaultValue="media"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
                  >
                    {TICKET_PRIORITIES.map((pr) => (
                      <option key={pr} value={pr}>
                        {TICKET_PRIORITY_LABELS[pr]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ticket-assignee"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Responsável (opcional)
                  </label>
                  <select
                    id="ticket-assignee"
                    name="assignee_id"
                    defaultValue=""
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="">Não atribuído</option>
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.full_name} ({p.department})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ticket-equipment"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Equipamento vinculado (opcional)
                  </label>
                  <select
                    id="ticket-equipment"
                    name="equipment_id"
                    defaultValue=""
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="">Nenhum equipamento</option>
                    {equipment.map((eq) => (
                      <option key={eq.id} value={eq.id}>
                        {eq.asset_tag} — {eq.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ticket-description"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Descrição detalhada *
                </label>
                <textarea
                  id="ticket-description"
                  name="description"
                  required
                  minLength={10}
                  rows={4}
                  placeholder="Informe sintomas, mensagens de erro, impacto e quando o problema começou."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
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
                  {isPending ? "Salvando..." : "Abrir chamado"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
