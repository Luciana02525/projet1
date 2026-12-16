import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/api-helpers";
import { createAllergene } from "@/lib/queries";

/** POST `/api/admin/allergenes` — Ajoute un allergène personnalisé depuis la vue 4A. */
export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const nom = typeof body.nom === "string" ? body.nom.trim() : "";
    if (!nom || nom.length > 80) {
      return NextResponse.json(
        { error: "Le nom de l'allergène est requis (80 caractères max)." },
        { status: 400 },
      );
    }

    const allergene = await createAllergene(nom);
    return NextResponse.json({ allergene }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/allergenes error:", err);
    return NextResponse.json(
      { error: "Impossible d'ajouter cet allergène." },
      { status: 500 },
    );
  }
}
