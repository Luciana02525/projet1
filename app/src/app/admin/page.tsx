import { redirect } from "next/navigation";
import { AdminPlatsManager } from "@/components/AdminPlatsManager";
import { getAdminSession } from "@/lib/auth";
import { countPendingCommandes, listPlats } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Page principale de gestion des plats gérant (`/admin` — vue 4).
 * Protégée par session HttpOnly : redirige vers `/admin/login` sinon.
 */
export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [plats, pendingCount] = await Promise.all([
    listPlats(),
    countPendingCommandes(),
  ]);

  return <AdminPlatsManager initialPlats={plats} pendingCount={pendingCount} />;
}
