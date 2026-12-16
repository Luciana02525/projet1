import { NextResponse } from "next/server";
import { requireAdminApi, validatePlatPayload } from "@/lib/api-helpers";
import { createPlat, listPlats } from "@/lib/queries";

/** GET `/api/admin/plats` — Retourne tous les plats (actifs et inactifs) pour le gérant. */
export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const plats = await listPlats();
  return NextResponse.json({ plats });
}

/** POST `/api/admin/plats` — Crée une nouvelle fiche repas après validation serveur. */
export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const body = await request.json();
    const { data, error } = validatePlatPayload(body);
    if (!data || error) {
      return NextResponse.json({ error: error || "Données invalides." }, { status: 400 });
    }
    const plat = await createPlat(data);
    return NextResponse.json({ plat }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/plats error:", err);
    return NextResponse.json(
      { error: "Impossible de créer la fiche repas." },
      { status: 500 },
    );
  }
}
