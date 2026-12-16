import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/api-helpers";
import { listCommandes } from "@/lib/queries";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const commandes = await listCommandes();
  return NextResponse.json({ commandes });
}
