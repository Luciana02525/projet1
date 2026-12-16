import { NextResponse } from "next/server";
import { clearAdminSessionCookie } from "@/lib/auth";

/** POST `/api/auth/logout` — Efface le cookie de session du gérant. */
export async function POST() {
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
