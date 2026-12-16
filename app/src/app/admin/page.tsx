import { redirect } from "next/navigation";
import { AdminPlatsManager } from "@/components/AdminPlatsManager";
import { getAdminSession } from "@/lib/auth";
import { countPendingCommandes, listPlats } from "@/lib/queries";

export const dynamic = "force-dynamic";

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
