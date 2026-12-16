import { NextResponse } from "next/server";
import { ensureDbReady } from "@/lib/db";
import { setAdminSessionCookie, verifyPassword } from "@/lib/auth";

/** POST `/api/auth/login` — Authentifie le gérant et dépose le cookie HttpOnly de session. */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const identifiant =
      typeof body.identifiant === "string" ? body.identifiant.trim() : "";
    const motDePasse =
      typeof body.motDePasse === "string" ? body.motDePasse : "";

    if (!identifiant || !motDePasse) {
      return NextResponse.json(
        { error: "Identifiant et mot de passe requis." },
        { status: 400 },
      );
    }

    const pool = await ensureDbReady();
    const { rows } = await pool.query<{
      id: number;
      identifiant: string;
      mot_de_passe_hash: string;
    }>(
      "SELECT id, identifiant, mot_de_passe_hash FROM gerants WHERE identifiant = $1",
      [identifiant],
    );

    const user = rows[0];
    if (!user || !verifyPassword(motDePasse, user.mot_de_passe_hash)) {
      return NextResponse.json(
        { error: "Identifiant ou mot de passe incorrect." },
        { status: 401 },
      );
    }

    await setAdminSessionCookie(user.id, user.identifiant);
    return NextResponse.json({ ok: true, identifiant: user.identifiant });
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json(
      { error: "Erreur de connexion." },
      { status: 500 },
    );
  }
}
