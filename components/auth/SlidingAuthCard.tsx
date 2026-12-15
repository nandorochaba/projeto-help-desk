"use client";

import { useActionState, useState } from "react";
import {
  Building2,
  Eye,
  EyeOff,
  Headphones,
  KeyRound,
  Loader2,
  Mail,
  User,
} from "lucide-react";
import {
  signInAction,
  signUpAction,
  type AuthActionState,
} from "@/app/actions/auth";
import "./sliding-auth.css";

interface SlidingAuthCardProps {
  initialMode: "login" | "register";
  redirectTo?: string;
  demoEmail?: string;
  demoPassword?: string;
}

const initialAuthState: AuthActionState = {};

export function SlidingAuthCard({
  initialMode,
  redirectTo,
  demoEmail,
  demoPassword,
}: SlidingAuthCardProps) {
  const [isRegister, setIsRegister] = useState(initialMode === "register");

  // Login state
  const [loginState, loginAction, isLoginPending] = useActionState(
    signInAction,
    initialAuthState
  );
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register state
  const [registerState, registerAction, isRegisterPending] = useActionState(
    signUpAction,
    initialAuthState
  );
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  const hasDemoCredentials = Boolean(demoEmail && demoPassword);

  function switchMode(nextRegister: boolean) {
    setIsRegister(nextRegister);
    if (typeof window !== "undefined") {
      const targetUrl = nextRegister ? "/cadastro" : "/login";
      if (window.location.pathname !== targetUrl) {
        window.history.replaceState(null, "", targetUrl);
      }
    }
  }

  function fillDemoCredentials() {
    if (!demoEmail || !demoPassword) return;
    setLoginEmail(demoEmail);
    setLoginPassword(demoPassword);
  }

  return (
    <main className="auth-page">
      <div className={`auth-card${isRegister ? " active" : ""}`}>
        {/* Painel de Login */}
        <div
          className="auth-form-box login"
          aria-hidden={isRegister}
        >
          <form action={loginAction} className="w-full">
            <input type="hidden" name="redirect" value={redirectTo || "/dashboard"} />

            <div className="text-center">
              <h1 className="text-[28px] font-bold tracking-tight text-[#111827] sm:text-[32px]">
                Entrar
              </h1>
              <p className="mt-1 text-[13px] text-[#64748B]">
                Acesse a central de chamados e inventário de TI
              </p>
            </div>

            {loginState.error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-left text-xs font-medium text-red-700"
              >
                {loginState.error}
              </div>
            )}

            <div className="auth-input-box">
              <label htmlFor="login-email" className="sr-only">
                E-mail corporativo
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                tabIndex={isRegister ? -1 : 0}
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="E-mail corporativo"
                className="auth-input"
              />
              <span className="auth-input-icon pointer-events-none" aria-hidden="true">
                <Mail className="h-[18px] w-[18px]" />
              </span>
            </div>

            <div className="auth-input-box">
              <label htmlFor="login-password" className="sr-only">
                Senha
              </label>
              <input
                id="login-password"
                name="password"
                type={showLoginPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                tabIndex={isRegister ? -1 : 0}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Senha"
                className="auth-input"
              />
              <button
                type="button"
                tabIndex={isRegister ? -1 : 0}
                onClick={() => setShowLoginPassword((prev) => !prev)}
                className="auth-input-icon rounded p-1 transition-colors hover:text-[#111827]"
                aria-label={showLoginPassword ? "Ocultar senha" : "Mostrar senha"}
              >
                {showLoginPassword ? (
                  <EyeOff className="h-[18px] w-[18px]" />
                ) : (
                  <Eye className="h-[18px] w-[18px]" />
                )}
              </button>
            </div>

            <div className="mt-5">
              <button
                type="submit"
                disabled={isLoginPending}
                tabIndex={isRegister ? -1 : 0}
                className="auth-submit-btn"
              >
                {isLoginPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {isLoginPending ? "Validando acesso..." : "Entrar"}
              </button>
            </div>

            {hasDemoCredentials && (
              <div className="mt-5 rounded-xl border border-[#E5EAF1] bg-[#F8FAFC] p-3 text-left">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-semibold text-[#111827]">
                      Acesso de demonstração
                    </p>
                    <p className="truncate font-mono text-[11px] text-[#64748B]">
                      {demoEmail}
                    </p>
                  </div>
                  <button
                    type="button"
                    tabIndex={isRegister ? -1 : 0}
                    onClick={fillDemoCredentials}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#D8E0EB] bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#334155] transition-colors hover:border-[#2563EB]/40 hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-[#2563EB]" />
                    Preencher demo
                  </button>
                </div>
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#64748B]">
                  Conta com permissões limitadas autenticada via Supabase Auth.
                </p>
              </div>
            )}
          </form>
        </div>

        {/* Painel de Cadastro */}
        <div
          className="auth-form-box register"
          aria-hidden={!isRegister}
        >
          <form action={registerAction} className="w-full">
            <div className="text-center">
              <h1 className="text-[28px] font-bold tracking-tight text-[#111827] sm:text-[32px]">
                Criar conta
              </h1>
              <p className="mt-1 text-[13px] text-[#64748B]">
                Cadastre-se para abrir e acompanhar chamados
              </p>
            </div>

            {registerState.error && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-left text-xs font-medium text-red-700"
              >
                {registerState.error}
              </div>
            )}

            {registerState.success && (
              <div
                role="status"
                className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-left text-xs font-medium text-emerald-800"
              >
                {registerState.success}
              </div>
            )}

            <div className="auth-input-box">
              <label htmlFor="reg-full-name" className="sr-only">
                Nome completo
              </label>
              <input
                id="reg-full-name"
                name="full_name"
                type="text"
                required
                tabIndex={isRegister ? 0 : -1}
                placeholder="Nome completo"
                className="auth-input"
              />
              <span className="auth-input-icon pointer-events-none" aria-hidden="true">
                <User className="h-[18px] w-[18px]" />
              </span>
            </div>

            <div className="auth-input-box">
              <label htmlFor="reg-department" className="sr-only">
                Setor
              </label>
              <input
                id="reg-department"
                name="department"
                type="text"
                required
                tabIndex={isRegister ? 0 : -1}
                placeholder="Setor (ex.: Financeiro, Comercial, TI)"
                className="auth-input"
              />
              <span className="auth-input-icon pointer-events-none" aria-hidden="true">
                <Building2 className="h-[18px] w-[18px]" />
              </span>
            </div>

            <div className="auth-input-box">
              <label htmlFor="reg-email" className="sr-only">
                E-mail
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                tabIndex={isRegister ? 0 : -1}
                placeholder="E-mail"
                className="auth-input"
              />
              <span className="auth-input-icon pointer-events-none" aria-hidden="true">
                <Mail className="h-[18px] w-[18px]" />
              </span>
            </div>

            <div className="auth-input-box">
              <label htmlFor="reg-password" className="sr-only">
                Senha (mínimo 8 caracteres)
              </label>
              <input
                id="reg-password"
                name="password"
                type={showRegisterPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                tabIndex={isRegister ? 0 : -1}
                placeholder="Senha (mínimo 8 caracteres)"
                className="auth-input"
              />
              <button
                type="button"
                tabIndex={isRegister ? 0 : -1}
                onClick={() => setShowRegisterPassword((prev) => !prev)}
                className="auth-input-icon rounded p-1 transition-colors hover:text-[#111827]"
                aria-label={showRegisterPassword ? "Ocultar senha" : "Mostrar senha"}
              >
                {showRegisterPassword ? (
                  <EyeOff className="h-[18px] w-[18px]" />
                ) : (
                  <Eye className="h-[18px] w-[18px]" />
                )}
              </button>
            </div>

            <div className="mt-5">
              <button
                type="submit"
                disabled={isRegisterPending}
                tabIndex={isRegister ? 0 : -1}
                className="auth-submit-btn"
              >
                {isRegisterPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {isRegisterPending ? "Cadastrando..." : "Criar conta"}
              </button>
            </div>
          </form>
        </div>

        {/* Painel deslizante curvo */}
        <div className="auth-toggle-box">
          <div className="auth-toggle-panel toggle-left" aria-hidden={isRegister}>
            <div className="mb-2.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 sm:mb-3 sm:h-12 sm:w-12 sm:rounded-2xl">
              <Headphones className="h-5 w-5 text-white sm:h-6 sm:w-6" />
            </div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-blue-100 sm:text-[11px]">
              Sanyr Help Desk
            </p>
            <h2 className="mt-1 text-[24px] font-bold leading-tight tracking-tight text-white sm:text-[32px]">
              Olá, bem-vindo!
            </h2>
            <p className="mt-1.5 mb-3.5 max-w-[260px] text-[12.5px] leading-snug text-blue-100/95 sm:mt-2 sm:mb-5 sm:text-[13.5px] sm:leading-relaxed">
              Ainda não tem uma conta na central de suporte técnico?
            </p>
            <button
              type="button"
              tabIndex={isRegister ? -1 : 0}
              onClick={() => switchMode(true)}
              className="auth-outline-btn"
            >
              Criar conta
            </button>
          </div>

          <div className="auth-toggle-panel toggle-right" aria-hidden={!isRegister}>
            <div className="mb-2.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 sm:mb-3 sm:h-12 sm:w-12 sm:rounded-2xl">
              <Headphones className="h-5 w-5 text-white sm:h-6 sm:w-6" />
            </div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-blue-100 sm:text-[11px]">
              Sanyr Help Desk
            </p>
            <h2 className="mt-1 text-[24px] font-bold leading-tight tracking-tight text-white sm:text-[32px]">
              Bem-vindo de volta!
            </h2>
            <p className="mt-1.5 mb-3.5 max-w-[260px] text-[12.5px] leading-snug text-blue-100/95 sm:mt-2 sm:mb-5 sm:text-[13.5px] sm:leading-relaxed">
              Já possui uma conta cadastrada? Entre para acompanhar seus chamados.
            </p>
            <button
              type="button"
              tabIndex={isRegister ? 0 : -1}
              onClick={() => switchMode(false)}
              className="auth-outline-btn"
            >
              Entrar
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
