"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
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
    <div className="w-full max-w-sm">
      <div className="mb-7">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Entrar no SmartDesk
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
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
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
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
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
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
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isPending ? "Validando acesso..." : "Entrar"}
        </button>
      </form>

      {hasDemoCredentials && (
        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-800">Acesso de demonstração</p>
              <p className="mt-0.5 font-mono text-xs text-slate-600">{demoEmail}</p>
            </div>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <KeyRound className="h-3.5 w-3.5 text-blue-600" />
              Preencher demo
            </button>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
            Conta com permissões limitadas (sem exclusão de registros), autenticada via Supabase Auth.
          </p>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-slate-600">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="font-medium text-blue-600 hover:text-blue-700">
          Criar cadastro
        </Link>
      </p>
    </div>
  );
}
