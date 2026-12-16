import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import type { UpsertPlatInput } from "@/lib/queries";

/**
 * Garde d'authentification pour toutes les routes `/api/admin/**`.
 * @returns Une réponse HTTP 401 si non authentifié, sinon `null`.
 */
export async function requireAdminApi() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  }
  return null;
}

/** Convertit un segment d'URL en entier positif strict (> 0), ou `null` si invalide. */
export function parsePositiveInt(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

/**
 * Valide et normalise les données d'une fiche repas avant création ou mise à jour.
 * Convertit le prix saisi en euros vers des centimes entiers (`prix_cents`).
 */
export function validatePlatPayload(body: unknown): {
  data?: UpsertPlatInput;
  error?: string;
} {
  if (!body || typeof body !== "object") {
    return { error: "Données invalides." };
  }
  const obj = body as Record<string, unknown>;
  const nom = typeof obj.nom === "string" ? obj.nom.trim() : "";
  if (!nom || nom.length > 140) {
    return { error: "Le nom du plat est obligatoire (140 caractères max)." };
  }

  const prixEuros = Number(obj.prix_euros);
  if (!Number.isFinite(prixEuros) || prixEuros <= 0 || prixEuros > 500) {
    return { error: "Le prix doit être supérieur à 0 €." };
  }
  const prix_cents = Math.round(prixEuros * 100);

  const descriptionRaw =
    typeof obj.description === "string" ? obj.description.trim() : "";
  const description = descriptionRaw.length > 0 ? descriptionRaw : null;

  // Limite de taille pour éviter de saturer la base lorsque la photo est envoyée en Data URL
  const photoRaw = typeof obj.photo_url === "string" ? obj.photo_url.trim() : "";
  if (photoRaw.length > 500_000) {
    return { error: "La photo est trop volumineuse." };
  }
  const photo_url = photoRaw.length > 0 ? photoRaw : null;

  const allergeneIdsRaw = Array.isArray(obj.allergene_ids) ? obj.allergene_ids : [];
  const allergene_ids = allergeneIdsRaw
    .map((id) => Number(id))
    .filter((id) => Number.isInteger(id) && id > 0);

  return {
    data: {
      nom,
      prix_cents,
      description,
      photo_url,
      allergene_ids,
    },
  };
}
