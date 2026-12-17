"use client";

import { useState } from "react";
import { CheckCircle2, MessageCircle, Minus, Plus, Trash2 } from "lucide-react";
import { buildWhatsAppUrl, formatEuro } from "@/lib/format";
import type { Commande, PanierItem } from "@/types/snack";

interface OrderFormProps {
  items: PanierItem[];
  onUpdateQty: (platId: number, delta: number) => void;
  onClearCart: () => void;
  onOrderSuccess?: () => void;
}

/**
 * Formulaire de panier et de validation de commande (vue 2 mobile/tablette et panneau PC 1C).
 * Enregistre la commande côté serveur puis propose l'envoi récapitulatif sur WhatsApp.
 */
export function OrderForm({
  items,
  onUpdateQty,
  onClearCart,
  onOrderSuccess,
}: OrderFormProps) {
  const [nomClient, setNomClient] = useState("");
  const [telephoneClient, setTelephoneClient] = useState("");
  const [rgpdAccepted, setRgpdAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    commande: Commande;
    orderedItems: PanierItem[];
  } | null>(null);

  const totalCents = items.reduce(
    (sum, item) => sum + item.prix_cents * item.quantite,
    0,
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (items.length === 0) {
      setError("Ajoutez au moins un plat à votre panier.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/commandes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nom_client: nomClient,
          telephone_client: telephoneClient,
          consentement_rgpd: rgpdAccepted,
          items: items.map((i) => ({ platId: i.platId, quantite: i.quantite })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'envoyer la commande.");
        return;
      }

      const snapshot = [...items];
      setConfirmedOrder({
        commande: data.commande as Commande,
        orderedItems: snapshot,
      });
      onClearCart();
      onOrderSuccess?.();
    } catch {
      setError("Erreur réseau. Réessayez dans un instant.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    const whatsappUrl = buildWhatsAppUrl({
      commandeId: confirmedOrder.commande.id,
      nomClient: confirmedOrder.commande.nom_client,
      telephoneClient: confirmedOrder.commande.telephone_client,
      items: confirmedOrder.orderedItems,
      totalCents: confirmedOrder.commande.total_cents,
    });

    return (
      /* --- Écran de confirmation après enregistrement de la commande --- */
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
        <CheckCircle2 className="mx-auto h-11 w-11 text-[#134E4A]" />
        <h2 className="mt-3 text-lg font-bold text-stone-900">
          Commande #{confirmedOrder.commande.id} envoyée
        </h2>
        <p className="mt-1 text-sm text-stone-600">
          Merci {confirmedOrder.commande.nom_client} ! Retrait et paiement sur place au Snack
          Traiteur M. PAYET le midi (fermeture à 14h00).
        </p>

        <div className="mt-4 rounded-xl border border-emerald-200 bg-white p-3 text-left text-xs text-stone-700">
          {confirmedOrder.orderedItems.map((item) => (
            <div key={item.platId} className="flex justify-between py-0.5">
              <span>
                {item.quantite}× {item.nom}
              </span>
              <span className="font-semibold">
                {formatEuro(item.prix_cents * item.quantite)}
              </span>
            </div>
          ))}
          <div className="mt-2 flex justify-between border-t border-[#E8DEC8] pt-2 text-sm font-bold text-stone-900">
            <span>Total</span>
            <span>{formatEuro(confirmedOrder.commande.total_cents)}</span>
          </div>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#134E4A] bg-white px-4 py-2.5 text-sm font-semibold text-[#134E4A] hover:bg-emerald-50"
        >
          <MessageCircle className="h-4 w-4" />
          Envoyer mon panier sur WhatsApp
        </a>

        <button
          type="button"
          onClick={() => {
            setConfirmedOrder(null);
            setNomClient("");
            setTelephoneClient("");
            setRgpdAccepted(false);
          }}
          className="mt-3 text-xs font-medium text-stone-600 underline hover:text-stone-900"
        >
          Passer une autre commande
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* --- Récapitulatif interactif du panier --- */}
      <div className="rounded-xl border border-[#E8DEC8] bg-[#FCF8F0] p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-stone-900">Votre panier</h2>
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="text-xs text-stone-500 hover:text-red-600"
            >
              Vider
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">
            Aucun plat sélectionné pour le moment.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {items.map((item) => (
              <div
                key={item.platId}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-stone-800">{item.nom}</p>
                  <p className="text-xs text-stone-500">
                    {formatEuro(item.prix_cents)} / barquette
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Retirer ${item.nom}`}
                    onClick={() => onUpdateQty(item.platId, -1)}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E8DEC8] bg-white text-stone-700 hover:bg-amber-50"
                  >
                    {item.quantite === 1 ? (
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    ) : (
                      <Minus className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <span className="w-5 text-center text-sm font-bold">
                    {item.quantite}
                  </span>
                  <button
                    type="button"
                    aria-label={`Ajouter ${item.nom}`}
                    onClick={() => onUpdateQty(item.platId, 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E8DEC8] bg-white text-stone-700 hover:bg-amber-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between border-t border-[#E8DEC8] pt-2.5 text-sm font-bold text-stone-900">
              <span>Total à payer sur place</span>
              <span className="text-[#C2410C]">{formatEuro(totalCents)}</span>
            </div>
          </div>
        )}
      </div>

      {/* --- Coordonnées client et consentement RGPD --- */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label
            htmlFor="nom_client"
            className="block text-xs font-semibold text-stone-700"
          >
            Nom / Prénom *
          </label>
          <input
            id="nom_client"
            type="text"
            required
            value={nomClient}
            onChange={(e) => setNomClient(e.target.value)}
            placeholder="Ex : Robert"
            className="mt-1 w-full rounded-lg border border-[#E8DEC8] bg-white px-3 py-2 text-sm text-stone-900 focus:border-[#C2410C] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="telephone_client"
            className="block text-xs font-semibold text-stone-700"
          >
            Téléphone *
          </label>
          <input
            id="telephone_client"
            type="tel"
            required
            value={telephoneClient}
            onChange={(e) => setTelephoneClient(e.target.value)}
            placeholder="Ex : 0692 XX XX XX"
            className="mt-1 w-full rounded-lg border border-[#E8DEC8] bg-white px-3 py-2 text-sm text-stone-900 focus:border-[#C2410C] focus:outline-none"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-2 text-xs text-stone-600">
          <input
            type="checkbox"
            checked={rgpdAccepted}
            onChange={(e) => setRgpdAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#E8DEC8] accent-[#C2410C]"
          />
          <span>
            J&apos;accepte que mon numéro soit utilisé uniquement pour suivre ma
            commande chez Snack Traiteur M. PAYET (RGPD).
          </span>
        </label>

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || items.length === 0}
          className="w-full rounded-xl bg-[#C2410C] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#9A3412] disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
        >
          {submitting ? "Envoi en cours..." : "Valider ma commande"}
        </button>
      </form>
    </div>
  );
}
