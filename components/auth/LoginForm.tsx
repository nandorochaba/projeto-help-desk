"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Headphones, KeyRound, Loader2 } from "lucide-react";
import { signInAction, type AuthActionState } from "@/app/actions/auth";

const initialState: AuthActionState = {};

export function LoginForm({
  redirectTo,
  demoEmail,
  demoPassword,
}: {
  redirectTo?: string;
  demoEmail?: string;
  demoPassword?: string;
}) {
  const [state, formAction, isPending] = useActionState(signInAction, initialState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const hasDemoCredentials = Boolean(demoEmail && demoPassword);

  function fillDemoCredentials() {
    if (!demoEmail || !demoPassword) return;
    setEmail(demoEmail);
    setPassword(demoPassword);
  }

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
        <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
          Entrar no Sanyr Help Desk
        </h2>
        <p className="mt-1.5 text-sm text-[#64748B]">
          Acesse a central de chamados e o controle de inventário de TI.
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

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="redirect" value={redirectTo || "/dashboard"} />

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-[13px] font-medium text-[#111827]"
          >
            E-mail corporativo
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@empresa.com.br"
            className="w-full rounded-lg border border-[#D8E0EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-[13px] font-medium text-[#111827]"
          >
            Senha
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite sua senha"
              className="w-full rounded-lg border border-[#D8E0EB] bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#94A3B8] hover:text-[#475569]"
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white shadow-[0_4px_12px_-3px_rgba(37,99,235,0.45)] transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isPending ? "Validando acesso..." : "Entrar"}
        </button>
      </form>

      {hasDemoCredentials && (
        <div className="mt-5 rounded-xl border border-[#E5EAF1] bg-[#F8FAFC] p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#111827]">Acesso de demonstração</p>
              <p className="mt-0.5 font-mono text-xs text-[#475569]">{demoEmail}</p>
            </div>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#D8E0EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF] hover:text-[#2563EB]"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#2563EB]" />
              Preencher demo
            </button>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-[#64748B]">
            Conta com permissões limitadas (sem exclusão de registros), autenticada via Supabase
            Auth.
          </p>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-[#64748B]">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="font-medium text-[#2563EB] hover:text-[#1D4ED8]">
          Criar cadastro
        </Link>
      </p>
    </div>
  );
}
