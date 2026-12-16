import { NextResponse } from "next/server";
import { listPlats } from "@/lib/queries";

/** GET `/api/plats` — Retourne les plats actifs visibles sur le menu client. */
export async function GET() {
  try {
    const plats = await listPlats({ onlyActive: true });
    return NextResponse.json({ plats });
  } catch (err) {
    console.error("GET /api/plats error:", err);
    return NextResponse.json(
      { error: "Impossible de charger les plats." },
      { status: 500 },
    );
  }
}
