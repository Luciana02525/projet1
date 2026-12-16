import { NextResponse } from "next/server";
import { parsePositiveInt, requireAdminApi, validatePlatPayload } from "@/lib/api-helpers";
import { patchPlatFlags, updatePlat } from "@/lib/queries";

/**
 * PATCH `/api/admin/plats/[id]` — Deux usages gérant :
 * 1. Bascule rapide en un clic d'un drapeau booléen (`actif` ou `disponible`) ;
 * 2. Mise à jour complète de la fiche repas depuis la vue 4A.
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) {
    return NextResponse.json({ error: "Identifiant de plat invalide." }, { status: 400 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    // Si seul un booléen est envoyé sans champ `nom`, on ne modifie que les drapeaux
    const hasFlagOnly =
      (typeof body.actif === "boolean" || typeof body.disponible === "boolean") &&
      body.nom === undefined;

    if (hasFlagOnly) {
      const plat = await patchPlatFlags(id, {
        actif: typeof body.actif === "boolean" ? body.actif : undefined,
        disponible: typeof body.disponible === "boolean" ? body.disponible : undefined,
      });
      if (!plat) {
        return NextResponse.json({ error: "Plat introuvable." }, { status: 404 });
      }
      return NextResponse.json({ plat });
    }

    const { data, error } = validatePlatPayload(body);
    if (!data || error) {
      return NextResponse.json({ error: error || "Données invalides." }, { status: 400 });
    }
    const plat = await updatePlat(id, data);
    if (!plat) {
      return NextResponse.json({ error: "Plat introuvable." }, { status: 404 });
    }
    return NextResponse.json({ plat });
  } catch (err) {
    console.error("PATCH /api/admin/plats/[id] error:", err);
    return NextResponse.json(
      { error: "Impossible de mettre à jour le plat." },
      { status: 500 },
    );
  }
}
