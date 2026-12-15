"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Headphones, Loader2 } from "lucide-react";
import { signUpAction, type AuthActionState } from "@/app/actions/auth";

const initialState: AuthActionState = {};

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(signUpAction, initialState);

  return (
    <div className="w-full">
      <div className="mb-6 flex items-center gap-2.5 lg:hidden">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#101522] text-white">
          <Headphones className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-[#111827]">Sanyr Help Desk</p>
          <p className="text-[11px] text-[#64748B]">Central de Suporte</p>
        </div>
      </div>

      <div className="mb-7">
        <h2 className="text-2xl font-bold tracking-tight text-[#111827]">Criar conta</h2>
        <p className="mt-1.5 text-sm text-[#64748B]">
          Cadastre-se para abrir e acompanhar chamados de suporte.
        </p>
      </div>

      {state.error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}

      {state.success && (
        <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
          {state.success}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="full_name"
            className="mb-1.5 block text-[13px] font-medium text-[#111827]"
          >
            Nome completo
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            required
            placeholder="Ex.: Mariana Souza"
            className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
          />
        </div>

        <div>
          <label
            htmlFor="department"
            className="mb-1.5 block text-[13px] font-medium text-[#111827]"
          >
            Setor
          </label>
          <input
            id="department"
            name="department"
            type="text"
            required
            placeholder="Ex.: Financeiro, Comercial, TI"
            className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-[13px] font-medium text-[#111827]"
          >
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="nome@empresa.com.br"
            className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-[13px] font-medium text-[#111827]"
          >
            Senha (mínimo 8 caracteres)
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="Crie uma senha forte"
            className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white shadow-[0_4px_12px_-3px_rgba(37,99,235,0.45)] transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isPending ? "Cadastrando..." : "Criar conta"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#64748B]">
        Já possui conta?{" "}
        <Link href="/login" className="font-medium text-[#2563EB] hover:text-[#1D4ED8]">
          Voltar para login
        </Link>
      </p>
    </div>
  );
}
