"use client";

import { useState, type ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { ToastProvider } from "@/components/ui/ToastProvider";
import type { AppShellMeta } from "@/lib/data/queries";
import type { Profile } from "@/types/domain";

interface AppShellProps {
  profile: Profile | null;
  meta: AppShellMeta;
  children: ReactNode;
}

export function AppShell({ profile, meta, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-[#F5F7FB]">
        <Sidebar
          profile={profile}
          lastUpdatedAt={meta.lastUpdatedAt}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            profile={profile}
            openAlertCount={meta.openAlertCount}
            notifications={meta.notifications}
            onOpenMobileMenu={() => setMobileOpen(true)}
          />

          <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {profile?.role === "demo" && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200/80 bg-blue-50/75 px-4 py-2.5 text-xs text-blue-900">
                <span>
                  Sessão em <strong>conta de demonstração</strong>: criação e edição de
                  chamados e inventário habilitadas; exclusão bloqueada via RLS.
                </span>
                <span className="font-mono text-[11px] text-blue-700">{profile.email}</span>
              </div>
            )}
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
