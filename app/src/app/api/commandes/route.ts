import { NextResponse } from "next/server";
import { createCommande } from "@/lib/queries";

/**
 * POST `/api/commandes` — Enregistre une nouvelle commande client après validation
 * du nom, du téléphone (8 à 15 chiffres), du consentement RGPD et des quantités.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const nom_client =
      typeof body.nom_client === "string" ? body.nom_client.trim() : "";
    const telephone_client =
      typeof body.telephone_client === "string" ? body.telephone_client.trim() : "";
    const consentement_rgpd = body.consentement_rgpd === true;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    // Validation des coordonnées client et de l'accord RGPD
    if (!nom_client || nom_client.length > 120) {
      return NextResponse.json(
        { error: "Veuillez saisir votre nom / prénom." },
        { status: 400 },
      );
    }
    const digits = telephone_client.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15) {
      return NextResponse.json(
        { error: "Veuillez saisir un numéro de téléphone valide." },
        { status: 400 },
      );
    }
    if (!consentement_rgpd) {
      return NextResponse.json(
        { error: "Veuillez accepter l'utilisation de votre numéro pour suivre la commande (RGPD)." },
        { status: 400 },
      );
    }

    // Filtrage strict des lignes du panier (entiers positifs, max 50 barquettes par ligne)
    const items = rawItems
      .map((entry) => {
        if (!entry || typeof entry !== "object") return null;
        const item = entry as Record<string, unknown>;
        const platId = Number(item.platId);
        const quantite = Number(item.quantite);
        if (!Number.isInteger(platId) || platId <= 0) return null;
        if (!Number.isInteger(quantite) || quantite <= 0 || quantite > 50) return null;
        return { platId, quantite };
      })
      .filter((x): x is { platId: number; quantite: number } => x !== null);

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Votre panier est vide." },
        { status: 400 },
      );
    }

    const commande = await createCommande({
      nom_client,
      telephone_client,
      consentement_rgpd,
      items,
    });

    return NextResponse.json({ commande }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur lors de l'enregistrement de la commande.";
    const status = message.includes("n'est plus disponible") || message.includes("n'existe plus")
      ? 409
      : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
