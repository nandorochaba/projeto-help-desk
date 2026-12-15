import { BarChart3, HardDrive, Headphones, Ticket } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const params = await searchParams;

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

        <div className="max-w-md space-y-6">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-white">
            Gestão de suporte técnico e ativos de TI em um único lugar.
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">
            Registre chamados, acompanhe responsáveis e histórico de alterações, controle
            equipamentos por setor e consulte indicadores calculados diretamente no banco
            PostgreSQL.
          </p>

          <ul className="space-y-3.5 pt-2 text-sm text-slate-300">
            <li className="flex items-start gap-3">
              <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
              <span>Chamados com prioridade, categoria, comentários e histórico de mudanças.</span>
            </li>
            <li className="flex items-start gap-3">
              <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
              <span>Inventário de ativos vinculados a setores e colaboradores responsáveis.</span>
            </li>
            <li className="flex items-start gap-3">
              <BarChart3 className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
              <span>Indicadores reais de fila e tempo médio de resolução (MTTR).</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-500">
          Autenticação via Supabase Auth · Políticas RLS no PostgreSQL
        </p>
      </div>

      <div className="flex items-center justify-center bg-[#F5F7FB] px-6 py-12 lg:col-span-7">
        <div className="saas-card w-full max-w-md p-7 sm:p-8">
          <LoginForm
            redirectTo={params.redirect}
            demoEmail={process.env.NEXT_PUBLIC_DEMO_EMAIL}
            demoPassword={process.env.NEXT_PUBLIC_DEMO_PASSWORD}
          />
        </div>
      </div>
    </div>
  );
}
