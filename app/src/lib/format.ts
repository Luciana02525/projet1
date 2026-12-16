import type { PanierItem } from "@/types/snack";

/** Formate un montant en centimes vers un prix lisible en euros (`8,50 €`). */
export function formatEuro(cents: number): string {
  return (cents / 100).toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " €";
}

/** Formate un horodatage ISO en heure locale de La Réunion (`10h45`). */
export function formatHeure(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Indian/Reunion",
    })
      .format(new Date(isoDate))
      .replace(":", "h");
  } catch {
    return isoDate;
  }
}

/**
 * Construit le lien `wa.me` pré-rempli avec le récapitulatif de la commande validée
 * afin que le client puisse l'envoyer sur WhatsApp en un clic.
 */
export function buildWhatsAppUrl(params: {
  commandeId: number;
  nomClient: string;
  telephoneClient: string;
  items: PanierItem[];
  totalCents: number;
}): string {
  const lines = [
    `Bonjour Snack Traiteur M. PAYET,`,
    `Voici ma commande #${params.commandeId} :`,
    ...params.items.map(
      (item) =>
        `- ${item.quantite}x ${item.nom} (${formatEuro(item.prix_cents * item.quantite)})`,
    ),
    `Total : ${formatEuro(params.totalCents)}`,
    `Nom : ${params.nomClient}`,
    `Tel : ${params.telephoneClient}`,
  ];

  const text = encodeURIComponent(lines.join("\n"));
  const rawPhone = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE ?? "").replace(/\D/g, "");
  return rawPhone
    ? `https://wa.me/${rawPhone}?text=${text}`
    : `https://wa.me/?text=${text}`;
}
