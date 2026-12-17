import type { ReactNode } from "react";
import { AdminOrdersProvider } from "@/components/AdminOrdersProvider";
import { getAdminSession } from "@/lib/auth";
import { listPendingCommandesSummary } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Layout de l'espace gérant (`/admin/**`).
 * Active la surveillance temps réel des nouvelles commandes uniquement lorsque la session
 * gérant est authentifiée (évite toute requête admin sur `/admin/login`).
 */
export default async function AdminLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const session = await getAdminSession();
  if (!session) {
    return <>{children}</>;
  }

  const initialPending = await listPendingCommandesSummary();

  return (
    <AdminOrdersProvider initialPending={initialPending}>
      {children}
    </AdminOrdersProvider>
  );
}
