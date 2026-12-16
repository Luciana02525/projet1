"use client";

import { useEffect, useState } from "react";
import { Bell, Check, Phone, RefreshCw } from "lucide-react";
import { AdminHeader } from "@/components/AdminHeader";
import { formatEuro, formatHeure } from "@/lib/format";
import type { Commande } from "@/types/snack";

interface AdminCommandesManagerProps {
  initialCommandes: Commande[];
}

/**
 * Écran de réception et validation des commandes clients (vue 5).
 * Actualise automatiquement la liste toutes les 10 secondes pendant le service.
 */
export function AdminCommandesManager({
  initialCommandes,
}: AdminCommandesManagerProps) {
  const [commandes, setCommandes] = useState<Commande[]>(initialCommandes);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const pendingCommandes = commandes.filter((c) => c.statut === "en_attente");

  async function refreshCommandes() {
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
  }

  useEffect(() => {
    const timer = setInterval(() => {
      void refreshCommandes();
    }, 10_000);
    return () => clearInterval(timer);
  }, []);

  async function handleValider(id: number) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/commandes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statut: "validee" }),
      });
      if (res.ok) {
        setCommandes((prev) =>
          prev.map((c) => (c.id === id ? { ...c, statut: "validee" } : c)),
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-10">
      <AdminHeader activeTab="commandes" pendingCount={pendingCommandes.length} />

      {/* --- Liste et bandeau de notifications des commandes --- */}
      <main className="mx-auto max-w-3xl px-4 pt-4">
        {/* Bandeau notification commandes en attente */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-950 sm:text-sm">
            <Bell className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              {pendingCommandes.length > 0
                ? `${pendingCommandes.length} nouvelle(s) commande(s) en attente (#${pendingCommandes[0].id} — ${formatHeure(pendingCommandes[0].created_at)})`
                : "Aucune commande en attente (actualisation auto toutes les 10s)"}
            </span>
          </div>
          <button
            type="button"
            onClick={refreshCommandes}
            disabled={refreshing}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Actualiser
          </button>
        </div>

        {/* --- Cartes des commandes (en attente puis validées) --- */}
        <div className="mt-4 space-y-3">
          {commandes.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Aucune commande reçue pour le moment.
            </div>
          ) : (
            commandes.map((cmd) => {
              const isPending = cmd.statut === "en_attente";
              return (
                <article
                  key={cmd.id}
                  className={`rounded-xl border p-4 shadow-sm ${
                    isPending
                      ? "border-slate-700 bg-white"
                      : "border-slate-200 bg-slate-50/80"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        #{cmd.id} — {cmd.nom_client} ({formatHeure(cmd.created_at)})
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Statut :{" "}
                        <span
                          className={`font-semibold ${
                            isPending ? "text-amber-700" : "text-emerald-700"
                          }`}
                        >
                          {isPending ? "En attente de validation" : "Validée"}
                        </span>
                      </p>
                    </div>

                    <a
                      href={`tel:${cmd.telephone_client}`}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {cmd.telephone_client}
                    </a>
                  </div>

                  <div className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 text-sm text-slate-700">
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
                    <div className="flex justify-between pt-1 text-sm font-bold text-slate-900">
                      <span>Total</span>
                      <span>{formatEuro(cmd.total_cents)}</span>
                    </div>
                  </div>

                  <div className="mt-3">
                    {isPending ? (
                      <button
                        type="button"
                        disabled={busyId === cmd.id}
                        onClick={() => handleValider(cmd.id)}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:bg-slate-400"
                      >
                        <Check className="h-4 w-4" />
                        {busyId === cmd.id
                          ? "Validation..."
                          : "Valider la commande"}
                      </button>
                    ) : (
                      <div className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-200/70 px-4 py-2 text-xs font-bold text-slate-600">
                        <Check className="h-4 w-4 text-emerald-700" />
                        Commande validée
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
