import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { getAppShellMeta, getCurrentUserAndProfile } from "@/lib/data/queries";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const session = await getCurrentUserAndProfile();

  if (!session) {
    redirect("/login");
  }

  const meta = await getAppShellMeta();

  return (
    <AppShell profile={session.profile} meta={meta}>
      {children}
    </AppShell>
  );
}
