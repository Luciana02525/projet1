import { NextResponse } from "next/server";
import { parsePositiveInt, requireAdminApi } from "@/lib/api-helpers";
import { updateCommandeStatut } from "@/lib/queries";
import type { StatutCommande } from "@/types/snack";

/** PATCH `/api/admin/commandes/[id]` — Permet au gérant de valider une commande reçue. */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id: rawId } = await context.params;
  const id = parsePositiveInt(rawId);
  if (!id) {
    return NextResponse.json({ error: "Identifiant de commande invalide." }, { status: 400 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const statut: StatutCommande =
      body.statut === "en_attente" ? "en_attente" : "validee";
    const updated = await updateCommandeStatut(id, statut);
    if (!updated) {
      return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, statut });
  } catch (err) {
    console.error("PATCH /api/admin/commandes/[id] error:", err);
    return NextResponse.json(
      { error: "Impossible de mettre à jour la commande." },
      { status: 500 },
    );
  }
}
