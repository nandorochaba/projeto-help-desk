import { Headphones } from "lucide-react";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function CadastroPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      <div
        className="hidden flex-col justify-between bg-[#101522] p-10 text-slate-100 lg:col-span-5 lg:flex"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 88%, rgba(37, 99, 235, 0.16), transparent 46%), linear-gradient(180deg, #101522 0%, #0D121D 100%)",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/10">
            <Headphones className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[15.5px] font-semibold tracking-tight text-white">
              Sanyr Help Desk
            </p>
            <p className="text-xs text-slate-400">Central de Suporte</p>
          </div>
        </div>

        <div className="max-w-md space-y-4">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-white">
            Abra e acompanhe seus chamados de suporte.
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">
            Novos usuários recebem perfil de solicitante com criação automática vinculada ao
            Supabase Auth.
          </p>
        </div>

        <p className="text-xs text-slate-500">
          Sanyr Help Desk · Next.js + TypeScript + Supabase
        </p>
      </div>

      <div className="flex items-center justify-center bg-[#F5F7FB] px-6 py-12 lg:col-span-7">
        <div className="saas-card w-full max-w-md p-7 sm:p-8">
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
