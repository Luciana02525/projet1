import { redirect } from "next/navigation";
import { PlatForm } from "@/components/PlatForm";
import { getAdminSession } from "@/lib/auth";
import { listAllergenes } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function NouveauPlatPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const allergenes = await listAllergenes();
  return <PlatForm initialAllergenes={allergenes} />;
}
