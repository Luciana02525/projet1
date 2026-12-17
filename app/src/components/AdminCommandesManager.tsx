"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, Check, Phone, RefreshCw, Trash2 } from "lucide-react";
import { AdminHeader } from "@/components/AdminHeader";
import { useAdminOrders } from "@/components/AdminOrdersProvider";
import { formatEuro, formatHeure } from "@/lib/format";
import type { Commande } from "@/types/snack";

interface AdminCommandesManagerProps {
  initialCommandes: Commande[];
}

/**
 * Écran de réception, validation et nettoyage des commandes clients (vue 5).
 * Synchronisé automatiquement avec la surveillance globale toutes les 5 secondes.
 */
export function AdminCommandesManager({
  initialCommandes,
}: AdminCommandesManagerProps) {
  const liveOrders = useAdminOrders();
  const [commandes, setCommandes] = useState<Commande[]>(initialCommandes);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const pendingCommandes = commandes.filter((c) => c.statut === "en_attente");
  const pendingSignature = liveOrders?.pendingSignature;

  const refreshCommandes = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/commandes", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCommandes(data.commandes as Commande[]);
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Rafraîchit la liste détaillée dès que le compteur/signature live évolue
  useEffect(() => {
    if (pendingSignature === undefined) return;
    void refreshCommandes();
  }, [pendingSignature, refreshCommandes]);

  async function handleValider(id: number) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/commandes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statut: "validee" }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Impossible de valider la commande.");
        return;
      }
      setCommandes((prev) =>
        prev.map((c) => (c.id === id ? { ...c, statut: "validee" } : c)),
      );
      void liveOrders?.syncPendingNow();
    } catch {
      setError("Erreur réseau lors de la validation.");
    } finally {
      setBusyId(null);
    }
  }

  /** Supprime définitivement une commande déjà validée après confirmation gérant. */
  async function handleDeleteValidated(id: number) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/commandes/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Impossible de supprimer la commande.");
        return;
      }
      setCommandes((prev) => prev.filter((c) => c.id !== id));
      setConfirmDeleteId(null);
    } catch {
      setError("Erreur réseau lors de la suppression.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#FCF8F0] pb-10">
      <AdminHeader activeTab="commandes" pendingCount={pendingCommandes.length} />

      {/* --- Liste et bandeau de notifications des commandes --- */}
      <main className="mx-auto max-w-3xl px-4 pt-4">
        {/* Bandeau notification commandes en attente */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-950 sm:text-sm">
            <Bell className="h-4 w-4 shrink-0 text-[#C2410C]" />
            <span>
              {pendingCommandes.length > 0
                ? `${pendingCommandes.length} nouvelle(s) commande(s) en attente (#${pendingCommandes[0].id} — ${formatHeure(pendingCommandes[0].created_at)})`
                : "Aucune commande en attente (surveillance auto toutes les 5s)"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              void refreshCommandes();
              void liveOrders?.syncPendingNow();
            }}
            disabled={refreshing}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Actualiser
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
          >
            {error}
          </p>
        )}

        {/* --- Cartes des commandes (en attente puis validées) --- */}
        <div className="mt-4 space-y-3">
          {commandes.length === 0 ? (
            <div className="rounded-2xl border border-[#E8DEC8] bg-white p-8 text-center text-sm text-stone-500">
              Aucune commande reçue pour le moment.
            </div>
          ) : (
            commandes.map((cmd) => {
              const isPending = cmd.statut === "en_attente";
              return (
                <article
                  key={cmd.id}
                  className={`rounded-2xl border p-4 shadow-sm ${
                    isPending
                      ? "border-[#C2410C]/50 bg-white"
                      : "border-[#E8DEC8] bg-stone-100/75"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-stone-900">
                        #{cmd.id} — {cmd.nom_client} ({formatHeure(cmd.created_at)})
                      </h2>
                      <p className="mt-0.5 text-xs text-stone-500">
                        Statut :{" "}
                        <span
                          className={`font-semibold ${
                            isPending ? "text-[#C2410C]" : "text-[#134E4A]"
                          }`}
                        >
                          {isPending ? "En attente de validation" : "Validée"}
                        </span>
                      </p>
                    </div>

                    <a
                      href={`tel:${cmd.telephone_client}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E8DEC8] bg-[#FCF8F0] px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-amber-50"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {cmd.telephone_client}
                    </a>
                  </div>

                  <div className="mt-3 space-y-1 border-t border-[#E8DEC8]/70 pt-2.5 text-sm text-stone-700">
                    {cmd.lignes.map((ligne) => (
                      <div key={ligne.id} className="flex justify-between">
                        <span>
                          {ligne.quantite}× {ligne.nom_plat}
                        </span>
                        <span className="font-semibold">
                          {formatEuro(ligne.prix_unitaire_cents * ligne.quantite)}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between pt-1 text-sm font-bold text-stone-900">
                      <span>Total</span>
                      <span className="text-[#C2410C]">{formatEuro(cmd.total_cents)}</span>
                    </div>
                  </div>

                  <div className="mt-3">
                    {isPending ? (
                      <button
                        type="button"
                        disabled={busyId === cmd.id}
                        onClick={() => handleValider(cmd.id)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C2410C] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#9A3412] disabled:bg-stone-300 disabled:text-stone-500"
                      >
                        <Check className="h-4 w-4" />
                        {busyId === cmd.id
                          ? "Validation..."
                          : "Valider la commande"}
                      </button>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E8DEC8] bg-stone-200/70 px-4 py-2 text-xs font-bold text-stone-600">
                          <Check className="h-4 w-4 text-[#134E4A]" />
                          Commande validée
                        </div>

                        {confirmDeleteId === cmd.id ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busyId === cmd.id}
                              onClick={() => void handleDeleteValidated(cmd.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-red-700 disabled:bg-stone-300 disabled:text-stone-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {busyId === cmd.id ? "Suppression..." : "Confirmer"}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === cmd.id}
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-xl border border-[#E8DEC8] bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 disabled:opacity-50"
                            >
                              Annuler
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === cmd.id}
                            onClick={() => {
                              setError(null);
                              setConfirmDeleteId(cmd.id);
                            }}
                            aria-label={`Supprimer la commande validée #${cmd.id}`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Supprimer
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
