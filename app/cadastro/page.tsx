import { ShieldCheck } from "lucide-react";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function CadastroPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      <div className="hidden flex-col justify-between bg-slate-950 p-10 text-slate-100 lg:col-span-5 lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight text-white">SmartDesk</p>
            <p className="text-xs text-slate-400">Central de Chamados e Inventário</p>
          </div>
        </div>

        <div className="max-w-md space-y-4">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-white">
            Abra e acompanhe seus chamados de suporte.
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">
            Novos usuários recebem perfil de solicitante com criação automática de perfil
            vinculado ao Supabase Auth.
          </p>
        </div>

        <p className="text-xs text-slate-500">SmartDesk · Next.js + TypeScript + Supabase</p>
      </div>

      <div className="flex items-center justify-center bg-white px-6 py-12 lg:col-span-7">
        <RegisterForm />
      </div>
    </div>
  );
}
