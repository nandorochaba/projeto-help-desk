import { BarChart3, HardDrive, ShieldCheck, Ticket } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const params = await searchParams;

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
              <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              <span>Chamados com prioridade, categoria, comentários e histórico de mudanças.</span>
            </li>
            <li className="flex items-start gap-3">
              <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              <span>Inventário de ativos vinculados a setores e colaboradores responsáveis.</span>
            </li>
            <li className="flex items-start gap-3">
              <BarChart3 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              <span>Indicadores reais de fila e tempo médio de resolução (MTTR).</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-500">
          Autenticação via Supabase Auth · Políticas RLS no PostgreSQL
        </p>
      </div>

      <div className="flex items-center justify-center bg-white px-6 py-12 lg:col-span-7">
        <LoginForm
          redirectTo={params.redirect}
          demoEmail={process.env.NEXT_PUBLIC_DEMO_EMAIL}
          demoPassword={process.env.NEXT_PUBLIC_DEMO_PASSWORD}
        />
      </div>
    </div>
  );
}
