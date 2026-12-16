"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { AdminHeader } from "@/components/AdminHeader";
import { PlatCard } from "@/components/PlatCard";
import type { Plat } from "@/types/snack";

interface AdminPlatsManagerProps {
  initialPlats: Plat[];
  pendingCount: number;
}

/**
 * Tableau de gestion des fiches repas du gérant (vue 4).
 * Permet d'ajouter/modifier un plat et de basculer `actif` ou `disponible` en un clic.
 */
export function AdminPlatsManager({
  initialPlats,
  pendingCount,
}: AdminPlatsManagerProps) {
  const [plats, setPlats] = useState<Plat[]>(initialPlats);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** Met à jour un drapeau booléen (`actif` ou `disponible`) sans recharger la page. */
  async function toggleFlag(
    plat: Plat,
    field: "actif" | "disponible",
  ) {
    setBusyId(plat.id);
    setError(null);
    const nextValue = !plat[field];
    try {
      const res = await fetch(`/api/admin/plats/${plat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextValue }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de la mise à jour.");
        return;
      }
      setPlats((prev) =>
        prev.map((p) => (p.id === plat.id ? (data.plat as Plat) : p)),
      );
    } catch {
      setError("Erreur réseau.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-10">
      <AdminHeader activeTab="plats" pendingCount={pendingCount} />

      {/* --- Bouton création + Liste des plats gérant --- */}
      <main className="mx-auto max-w-3xl px-4 pt-4">
        <Link
          href="/admin/plats/nouveau"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Nouveau plat du jour
        </Link>

        {error && (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        <div className="mt-4 space-y-4">
          {plats.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Aucune fiche repas enregistrée. Cliquez sur « + Nouveau plat du jour ».
            </div>
          ) : (
            plats.map((plat) => {
              const isBusy = busyId === plat.id;
              return (
                <PlatCard
                  key={plat.id}
                  plat={plat}
                  headerRight={
                    <Link
                      href={`/admin/plats/${plat.id}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Pencil className="h-3 w-3" />
                      Modifier
                    </Link>
                  }
                  actions={
                    <div className="space-y-2">
                      {/* Bouton Actif / Pas actif (remplace + Commander de 1A) */}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => toggleFlag(plat, "actif")}
                        className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                          plat.actif
                            ? "bg-slate-800 text-white hover:bg-slate-900"
                            : "border border-slate-300 bg-slate-200 text-slate-700 hover:bg-slate-300"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-block h-2.5 w-2.5 rounded-full ${
                            plat.actif ? "bg-emerald-400" : "bg-slate-500"
                          }`}
                        />
                        {plat.actif
                          ? "Actif (clic : Pas actif)"
                          : "Pas actif (clic : Actif)"}
                      </button>

                      {/* Bouton 1-clic Passer en INDISPONIBLE / Remettre DISPONIBLE */}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => toggleFlag(plat, "disponible")}
                        className={`w-full rounded-lg border px-4 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                          plat.disponible
                            ? "border-slate-700 bg-slate-100 text-slate-900 hover:bg-amber-50"
                            : "border-emerald-700 bg-white text-emerald-800 hover:bg-emerald-50"
                        }`}
                      >
                        {plat.disponible
                          ? "Passer en INDISPONIBLE"
                          : "Remettre DISPONIBLE"}
                      </button>
                    </div>
                  }
                />
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
