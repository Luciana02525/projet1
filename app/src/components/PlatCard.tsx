import type { ReactNode } from "react";
import { Utensils } from "lucide-react";
import { formatEuro } from "@/lib/format";
import type { Plat } from "@/types/snack";

interface PlatCardProps {
  plat: Plat;
  headerRight?: ReactNode;
  actions: ReactNode;
  dimmed?: boolean;
}

/**
 * Carte plat partagée entre le menu client (`1A/1B/1C`) et l'écran gérant (`4`).
 * Affiche la photo, le nom, le prix, les allergènes et les actions contextuelles passées en prop.
 */
export function PlatCard({ plat, headerRight, actions, dimmed = false }: PlatCardProps) {
  const isMuted = dimmed || !plat.disponible || !plat.actif;

  return (
    <article
      className={`flex flex-col justify-between rounded-xl border p-4 shadow-sm transition ${
        isMuted
          ? "border-slate-200 bg-slate-50/90"
          : "border-slate-200 bg-white hover:border-amber-300"
      }`}
    >
      {/* --- Corps de la fiche repas (Photo + Infos + Allergènes) --- */}
      <div className="flex gap-3.5">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
          {plat.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={plat.photo_url}
              alt={plat.nom}
              className={`h-full w-full object-cover ${isMuted ? "opacity-60 grayscale" : ""}`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center text-slate-400">
              <Utensils className="h-6 w-6" />
              <span className="mt-1 text-[10px]">Photo</span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`text-base font-bold leading-snug ${
                isMuted ? "text-slate-500" : "text-slate-900"
              }`}
            >
              {plat.nom}
            </h3>
            {headerRight}
          </div>

          <p
            className={`mt-0.5 text-sm font-semibold ${
              isMuted ? "text-slate-500" : "text-amber-700"
            }`}
          >
            {formatEuro(plat.prix_cents)}
            {!plat.disponible && (
              <span className="ml-2 inline-block rounded bg-slate-200 px-1.5 py-0.5 text-[11px] font-bold text-slate-700">
                INDISPONIBLE
              </span>
            )}
          </p>

          {plat.description && (
            <p className="mt-1 line-clamp-2 text-xs text-slate-500">{plat.description}</p>
          )}

          {/* --- Liste des badges allergènes --- */}
          <div className="mt-2 flex flex-wrap gap-1">
            {plat.allergenes.length > 0 ? (
              plat.allergenes.map((alg) => (
                <span
                  key={alg.id}
                  className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900"
                >
                  Allergène : {alg.nom}
                </span>
              ))
            ) : (
              <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                Allergènes : Aucun déclaré
              </span>
            )}
          </div>
        </div>
      </div>

      {/* --- Zone des boutons d'action (Commander ou contrôles gérant) --- */}
      <div className="mt-3.5 space-y-2">{actions}</div>
    </article>
  );
}
