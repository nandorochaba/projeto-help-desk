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
  const [isUpdating, startUpdate] = useTransition();
  const [isCommenting, startComment] = useTransition();
  const [isStatusChanging, startStatus] = useTransition();

  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [commentBody, setCommentBody] = useState("");

  function handleQuickStatus(nextStatus: TicketStatus) {
    setFeedback(null);
    startStatus(async () => {
      const res = await changeTicketStatusAction(ticket.id, nextStatus);
      setFeedback({
        type: res.ok ? "ok" : "err",
        text: res.ok ? (res.message ?? "Status atualizado.") : (res.error ?? "Erro ao atualizar."),
      });
      if (res.ok) router.refresh();
    });
  }

  function handleEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    const formData = new FormData(e.currentTarget);

    startUpdate(async () => {
      const res = await updateTicketAction(formData);
      setFeedback({
        type: res.ok ? "ok" : "err",
        text: res.ok ? (res.message ?? "Alterações salvas.") : (res.error ?? "Falha ao salvar."),
      });
      if (res.ok) router.refresh();
    });
  }

  function handleCommentSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!commentBody.trim()) return;
    setFeedback(null);
    const formData = new FormData();
    formData.set("ticket_id", ticket.id);
    formData.set("body", commentBody);

    startComment(async () => {
      const res = await addTicketCommentAction(formData);
      if (res.ok) {
        setCommentBody("");
        setFeedback({ type: "ok", text: res.message ?? "Comentário registrado." });
        router.refresh();
      } else {
        setFeedback({ type: "err", text: res.error ?? "Erro ao enviar comentário." });
      }
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/chamados"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para chamados
        </Link>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-semibold text-blue-700">
                {ticket.code}
              </span>
              <TicketStatusBadge status={ticket.status} />
              <TicketPriorityBadge priority={ticket.priority} />
              <TicketCategoryBadge category={ticket.category} />
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              {ticket.title}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Aberto por <strong className="text-slate-700">{ticket.requester?.full_name ?? "—"}</strong>{" "}
              em <span className="font-mono">{formatDateTimeBR(ticket.created_at)}</span> ·
              Última atualização em{" "}
              <span className="font-mono">{formatDateTimeBR(ticket.updated_at)}</span>
            </p>
          </div>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Ações rápidas de status */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium text-slate-600">Alteração rápida de status:</span>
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
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50"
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
        {/* Coluna principal: edição + comentários */}
        <div className="space-y-6 lg:col-span-8">
          {/* Formulário de edição */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">Dados do chamado</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Edite informações permitidas, prioridade, responsável ou ativo relacionado.
            </p>

            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
              <input type="hidden" name="id" value={ticket.id} />

              <div>
                <label
                  htmlFor="edit-title"
                  className="mb-1 block text-xs font-medium text-slate-700"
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
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-description"
                  className="mb-1 block text-xs font-medium text-slate-700"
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
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="edit-status"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Status
                  </label>
                  <select
                    id="edit-status"
                    name="status"
                    defaultValue={ticket.status}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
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
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Prioridade
                  </label>
                  <select
                    id="edit-priority"
                    name="priority"
                    defaultValue={ticket.priority}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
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
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Categoria
                  </label>
                  <select
                    id="edit-category"
                    name="category"
                    defaultValue={ticket.category}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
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
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Responsável
                  </label>
                  <select
                    id="edit-assignee"
                    name="assignee_id"
                    defaultValue={ticket.assignee_id ?? ""}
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
                    htmlFor="edit-equipment"
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Equipamento vinculado
                  </label>
                  <select
                    id="edit-equipment"
                    name="equipment_id"
                    defaultValue={ticket.equipment_id ?? ""}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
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

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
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
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-slate-500" />
              <h2 className="text-base font-semibold text-slate-900">
                Comentários ({comments.length})
              </h2>
            </div>

            <div className="mt-4 space-y-3">
              {comments.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500">
                  Nenhum comentário registrado até o momento.
                </p>
              ) : (
                comments.map((comment) => (
                  <article
                    key={comment.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800">
                        {comment.author?.full_name ?? "Usuário"}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {formatDateTimeBR(comment.created_at)}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                      {comment.body}
                    </p>
                  </article>
                ))
              )}
            </div>

            <form onSubmit={handleCommentSubmit} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
              <label
                htmlFor="new-comment"
                className="block text-xs font-medium text-slate-700"
              >
                Adicionar comentário
              </label>
              <textarea
                id="new-comment"
                rows={3}
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Registre diagnóstico, passos executados ou resposta ao solicitante..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isCommenting || !commentBody.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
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

        {/* Coluna lateral: metadados + histórico de alterações */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-500" />
              <h2 className="text-sm font-semibold text-slate-900">Metadados</h2>
            </div>

            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Solicitante</dt>
                <dd className="text-right font-medium text-slate-800">
                  {ticket.requester?.full_name ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Setor solicitante</dt>
                <dd className="text-right font-medium text-slate-800">
                  {ticket.requester?.department ?? "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Responsável</dt>
                <dd className="text-right font-medium text-slate-800">
                  {ticket.assignee?.full_name ?? "Não atribuído"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Ativo vinculado</dt>
                <dd className="text-right font-mono font-medium text-slate-800">
                  {ticket.equipment ? `${ticket.equipment.asset_tag}` : "Nenhum"}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-slate-100 pt-3">
                <dt className="text-slate-500">Aberto em</dt>
                <dd className="font-mono text-slate-700 tabular-nums">
                  {formatDateTimeBR(ticket.created_at)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Resolvido em</dt>
                <dd className="font-mono text-slate-700 tabular-nums">
                  {formatDateTimeBR(ticket.resolved_at)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Fechado em</dt>
                <dd className="font-mono text-slate-700 tabular-nums">
                  {formatDateTimeBR(ticket.closed_at)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-slate-500" />
              <h2 className="text-sm font-semibold text-slate-900">
                Histórico de alterações ({events.length})
              </h2>
            </div>

            <ol className="mt-4 space-y-3 border-l border-slate-200 pl-4">
              {events.length === 0 ? (
                <li className="text-xs text-slate-500">Sem eventos registrados.</li>
              ) : (
                events.map((ev) => (
                  <li key={ev.id} className="relative text-xs">
                    <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-blue-600" />
                    <p className="font-medium text-slate-800">
                      {ev.details ?? ev.event_type}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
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
