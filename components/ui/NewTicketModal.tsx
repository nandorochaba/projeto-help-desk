"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, X } from "lucide-react";
import { createTicketAction } from "@/app/actions/tickets";
import { useToast } from "@/components/ui/ToastProvider";
import {
  TICKET_CATEGORIES,
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITIES,
  TICKET_PRIORITY_LABELS,
  type EquipmentItem,
  type Profile,
} from "@/types/domain";

interface NewTicketModalProps {
  open: boolean;
  onClose: () => void;
  profiles: Profile[];
  equipment: EquipmentItem[];
  onCreated?: (message: string) => void;
}

export function NewTicketModal({
  open,
  onClose,
  profiles,
  equipment,
  onCreated,
}: NewTicketModalProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const formEl = e.currentTarget;
    const formData = new FormData(formEl);

    startTransition(async () => {
      const res = await createTicketAction(formData);
      if (!res.ok) {
        const errText = res.error ?? "Não foi possível abrir o chamado.";
        setFormError(errText);
        showToast(errText, "error");
        return;
      }
      const msg = res.message ?? "Chamado aberto com sucesso.";
      formEl.reset();
      showToast(msg, "success");
      onCreated?.(msg);
      onClose();
      router.refresh();
    });
  }

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#101522]/55 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-novo-chamado-titulo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-scale-in max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E5EAF1] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5EAF1] px-6 py-4">
          <div>
            <h2
              id="modal-novo-chamado-titulo"
              className="text-lg font-semibold text-[#111827]"
            >
              Abrir chamado
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Registre um incidente ou solicitação técnica diretamente no PostgreSQL.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F5F7FB] hover:text-[#111827]"
            aria-label="Fechar modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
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
              className="mb-1.5 block text-[13px] font-medium text-[#111827]"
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
              className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ticket-category"
                className="mb-1.5 block text-[13px] font-medium text-[#111827]"
              >
                Categoria *
              </label>
              <select
                id="ticket-category"
                name="category"
                defaultValue="software"
                className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3 py-2.5 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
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
                className="mb-1.5 block text-[13px] font-medium text-[#111827]"
              >
                Prioridade *
              </label>
              <select
                id="ticket-priority"
                name="priority"
                defaultValue="media"
                className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3 py-2.5 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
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
                className="mb-1.5 block text-[13px] font-medium text-[#111827]"
              >
                Responsável (opcional)
              </label>
              <select
                id="ticket-assignee"
                name="assignee_id"
                defaultValue=""
                className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3 py-2.5 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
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
                className="mb-1.5 block text-[13px] font-medium text-[#111827]"
              >
                Equipamento vinculado (opcional)
              </label>
              <select
                id="ticket-equipment"
                name="equipment_id"
                defaultValue=""
                className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3 py-2.5 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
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
              className="mb-1.5 block text-[13px] font-medium text-[#111827]"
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
              className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E5EAF1] pt-4">
            <button
              type="button"
              onClick={onClose}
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
              {isPending ? "Salvando..." : "Abrir chamado"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
