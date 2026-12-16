import { notFound, redirect } from "next/navigation";
import { PlatForm } from "@/components/PlatForm";
import { getAdminSession } from "@/lib/auth";
import { getPlatById, listAllergenes } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Page d'édition d'une fiche repas existante (`/admin/plats/[id]` — vue 4A).
 * Vérifie la session, valide l'identifiant et renvoie 404 si le plat n'existe pas.
 */
export default async function ModifierPlatPage(context: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const [plat, allergenes] = await Promise.all([
    getPlatById(id),
    listAllergenes(),
  ]);

  if (!plat) {
    notFound();
  }

  return <PlatForm initialPlat={plat} initialAllergenes={allergenes} />;
}
