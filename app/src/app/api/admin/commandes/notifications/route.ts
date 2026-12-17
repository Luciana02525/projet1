import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/api-helpers";
import { listPendingCommandesSummary } from "@/lib/queries";

/**
 * GET `/api/admin/commandes/notifications` — Endpoint léger de surveillance gérant.
 * Retourne uniquement les commandes en attente pour alimenter la sonnerie, le toast et le badge live.
 */
export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const pending = await listPendingCommandesSummary();
  return NextResponse.json({ pending });
}
