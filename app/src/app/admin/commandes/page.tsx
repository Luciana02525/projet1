import { redirect } from "next/navigation";
import { AdminCommandesManager } from "@/components/AdminCommandesManager";
import { getAdminSession } from "@/lib/auth";
import { listCommandes } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminCommandesPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const commandes = await listCommandes();
  return <AdminCommandesManager initialCommandes={commandes} />;
}
