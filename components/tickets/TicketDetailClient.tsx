"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  History,
  Loader2,
  MessageSquare,
  Save,
  Send,
} from "lucide-react";
import {
  addTicketCommentAction,
  changeTicketStatusAction,
  updateTicketAction,
} from "@/app/actions/tickets";
import {
  PriorityDot,
  TicketCategoryBadge,
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/components/ui/Badges";
import { useToast } from "@/components/ui/ToastProvider";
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
  type TicketComment,
  type TicketEvent,
  type TicketStatus,
  type TicketSummary,
} from "@/types/domain";

interface TicketDetailClientProps {
  ticket: TicketSummary;
  comments: TicketComment[];
  events: TicketEvent[];
  profiles: Profile[];
  equipment: EquipmentItem[];
}

export function TicketDetailClient({
  ticket,
  comments,
  events,
  profiles,
  equipment,
}: TicketDetailClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isUpdating, startUpdate] = useTransition();
  const [isCommenting, startComment] = useTransition();
  const [isStatusChanging, startStatus] = useTransition();

  const [commentBody, setCommentBody] = useState("");

  function handleQuickStatus(nextStatus: TicketStatus) {
    startStatus(async () => {
      const res = await changeTicketStatusAction(ticket.id, nextStatus);
      if (res.ok) {
        showToast(res.message ?? "Status atualizado.", "success");
        router.refresh();
      } else {
        showToast(res.error ?? "Erro ao atualizar status.", "error");
      }
    });
  }

  function handleEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startUpdate(async () => {
      const res = await updateTicketAction(formData);
      if (res.ok) {
        showToast(res.message ?? "Alterações salvas.", "success");
        router.refresh();
      } else {
        showToast(res.error ?? "Falha ao salvar alterações.", "error");
      }
    });
  }

  function handleCommentSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!commentBody.trim()) return;
    const formData = new FormData();
    formData.set("ticket_id", ticket.id);
    formData.set("body", commentBody);

    startComment(async () => {
      const res = await addTicketCommentAction(formData);
      if (res.ok) {
        setCommentBody("");
        showToast(res.message ?? "Comentário registrado.", "success");
        router.refresh();
      } else {
        showToast(res.error ?? "Erro ao enviar comentário.", "error");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/chamados"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#64748B] transition-colors hover:text-[#111827]"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para chamados
        </Link>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <PriorityDot priority={ticket.priority} />
              <span className="font-mono text-sm font-semibold text-[#2563EB]">
                {ticket.code}
              </span>
              <TicketStatusBadge status={ticket.status} />
              <TicketPriorityBadge priority={ticket.priority} />
              <TicketCategoryBadge category={ticket.category} />
            </div>
            <h1 className="mt-2.5 text-[24px] font-bold tracking-tight text-[#111827] sm:text-[26px]">
              {ticket.title}
            </h1>
            <p className="mt-1 text-xs text-[#64748B]">
              Aberto por{" "}
              <strong className="font-semibold text-[#334155]">
                {ticket.requester?.full_name ?? "—"}
              </strong>{" "}
              em <span className="font-mono">{formatDateTimeBR(ticket.created_at)}</span> · Última
              atualização em{" "}
              <span className="font-mono">{formatDateTimeBR(ticket.updated_at)}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Ações rápidas de status */}
      <div className="saas-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[12.5px] font-medium text-[#475569]">
            Alteração rápida de status:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {TICKET_STATUSES.map((st) => {
              const active = ticket.status === st;
              return (
                <button
                  key={st}
                  type="button"
                  disabled={active || isStatusChanging}
                  onClick={() => handleQuickStatus(st)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#2563EB] bg-[#2563EB] text-white shadow-sm"
                      : "border-[#D8E0EB] bg-white text-[#334155] hover:bg-[#F5F7FB] disabled:opacity-50"
                  }`}
                >
                  {TICKET_STATUS_LABELS[st]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Coluna principal */}
        <div className="space-y-6 lg:col-span-8">
          <section className="saas-card p-5 sm:p-6">
            <h2 className="text-[15.5px] font-semibold text-[#111827]">Dados do chamado</h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Edite informações permitidas, prioridade, responsável ou ativo relacionado.
            </p>

            <form onSubmit={handleEditSubmit} className="mt-5 space-y-4">
              <input type="hidden" name="id" value={ticket.id} />

              <div>
                <label
                  htmlFor="edit-title"
                  className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                >
                  Título
                </label>
                <input
                  id="edit-title"
                  name="title"
                  type="text"
                  required
                  minLength={4}
                  defaultValue={ticket.title}
                  className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-description"
                  className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                >
                  Descrição
                </label>
                <textarea
                  id="edit-description"
                  name="description"
                  required
                  minLength={10}
                  rows={4}
                  defaultValue={ticket.description}
                  className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="edit-status"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Status
                  </label>
                  <select
                    id="edit-status"
                    name="status"
                    defaultValue={ticket.status}
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3 py-2.5 text-sm text-[#334155] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  >
                    {TICKET_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {TICKET_STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="edit-priority"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Prioridade
                  </label>
                  <select
                    id="edit-priority"
                    name="priority"
                    defaultValue={ticket.priority}
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3 py-2.5 text-sm text-[#334155] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  >
                    {TICKET_PRIORITIES.map((pr) => (
                      <option key={pr} value={pr}>
                        {TICKET_PRIORITY_LABELS[pr]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="edit-category"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Categoria
                  </label>
                  <select
                    id="edit-category"
                    name="category"
                    defaultValue={ticket.category}
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3 py-2.5 text-sm text-[#334155] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  >
                    {TICKET_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {TICKET_CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit-assignee"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Responsável
                  </label>
                  <select
                    id="edit-assignee"
                    name="assignee_id"
                    defaultValue={ticket.assignee_id ?? ""}
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3 py-2.5 text-sm text-[#334155] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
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
                    htmlFor="edit-equipment"
                    className="mb-1.5 block text-[13px] font-medium text-[#111827]"
                  >
                    Equipamento vinculado
                  </label>
                  <select
                    id="edit-equipment"
                    name="equipment_id"
                    defaultValue={ticket.equipment_id ?? ""}
                    className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3 py-2.5 text-sm text-[#334155] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  >
                    <option value="">Nenhum</option>
                    {equipment.map((eq) => (
                      <option key={eq.id} value={eq.id}>
                        {eq.asset_tag} — {eq.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end border-t border-[#F1F5F9] pt-4">
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#111827] px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1E293B] disabled:opacity-60"
                >
                  {isUpdating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {isUpdating ? "Salvando..." : "Salvar alterações"}
                </button>
              </div>
            </form>
          </section>

          {/* Comentários */}
          <section className="saas-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#475569]" />
              <h2 className="text-[15.5px] font-semibold text-[#111827]">
                Comentários ({comments.length})
              </h2>
            </div>

            <div className="mt-4 space-y-3">
              {comments.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#D8E0EB] bg-[#F8FAFC] px-4 py-7 text-center text-xs text-[#64748B]">
                  Nenhum comentário registrado até o momento.
                </p>
              ) : (
                comments.map((comment) => (
                  <article
                    key={comment.id}
                    className="rounded-xl border border-[#E5EAF1] bg-[#F8FAFC] p-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#111827]">
                        {comment.author?.full_name ?? "Usuário"}
                      </span>
                      <span className="font-mono text-[#64748B] tabular-nums">
                        {formatDateTimeBR(comment.created_at)}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-[13.5px] leading-relaxed text-[#334155]">
                      {comment.body}
                    </p>
                  </article>
                ))
              )}
            </div>

            <form
              onSubmit={handleCommentSubmit}
              className="mt-5 space-y-3 border-t border-[#F1F5F9] pt-4"
            >
              <label
                htmlFor="new-comment"
                className="block text-[13px] font-medium text-[#111827]"
              >
                Adicionar comentário
              </label>
              <textarea
                id="new-comment"
                rows={3}
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Registre diagnóstico, passos executados ou resposta ao solicitante..."
                className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isCommenting || !commentBody.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-[13.5px] font-medium text-white shadow-sm transition-colors hover:bg-[#1D4ED8] disabled:opacity-50"
                >
                  {isCommenting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {isCommenting ? "Enviando..." : "Enviar comentário"}
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Coluna lateral */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="saas-card p-5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#475569]" />
              <h2 className="text-[14.5px] font-semibold text-[#111827]">Metadados</h2>
            </div>

            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Solicitante</dt>
                <dd className="text-right font-medium text-[#111827]">
                  {ticket.requester?.full_name ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Setor solicitante</dt>
                <dd className="text-right font-medium text-[#111827]">
                  {ticket.requester?.department ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Responsável</dt>
                <dd className="text-right font-medium text-[#111827]">
                  {ticket.assignee?.full_name ?? "Não atribuído"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Ativo vinculado</dt>
                <dd className="text-right font-mono font-medium text-[#111827]">
                  {ticket.equipment ? ticket.equipment.asset_tag : "Nenhum"}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-[#F1F5F9] pt-3">
                <dt className="text-[#64748B]">Aberto em</dt>
                <dd className="font-mono text-[#334155] tabular-nums">
                  {formatDateTimeBR(ticket.created_at)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Resolvido em</dt>
                <dd className="font-mono text-[#334155] tabular-nums">
                  {formatDateTimeBR(ticket.resolved_at)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Fechado em</dt>
                <dd className="font-mono text-[#334155] tabular-nums">
                  {formatDateTimeBR(ticket.closed_at)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="saas-card p-5">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#475569]" />
              <h2 className="text-[14.5px] font-semibold text-[#111827]">
                Histórico de alterações ({events.length})
              </h2>
            </div>

            <ol className="mt-4 space-y-3.5 border-l border-[#E5EAF1] pl-4">
              {events.length === 0 ? (
                <li className="text-xs text-[#64748B]">Sem eventos registrados.</li>
              ) : (
                events.map((ev) => (
                  <li key={ev.id} className="relative text-xs">
                    <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-[#2563EB] ring-4 ring-white" />
                    <p className="font-medium text-[#111827]">
                      {ev.details ?? ev.event_type}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#64748B]">
                      {ev.actor?.full_name ?? "Sistema"} ·{" "}
                      <span className="font-mono">{formatDateTimeBR(ev.created_at)}</span>
                    </p>
                  </li>
                ))
              )}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
