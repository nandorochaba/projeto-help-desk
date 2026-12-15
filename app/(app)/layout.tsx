import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { getCurrentUserAndProfile } from "@/lib/data/queries";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const session = await getCurrentUserAndProfile();

  if (!session) {
    redirect("/login");
  }

  return <AppShell profile={session.profile}>{children}</AppShell>;
}
