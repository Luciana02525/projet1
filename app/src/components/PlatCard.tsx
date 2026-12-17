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
 * Met en valeur la photo en bandeau large (style Case Créole), le prix en badge curcuma/terracotta,
 * les allergènes et les actions contextuelles passées en prop.
 */
export function PlatCard({ plat, headerRight, actions, dimmed = false }: PlatCardProps) {
  const isMuted = dimmed || !plat.disponible || !plat.actif;

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border shadow-sm transition ${
        isMuted
          ? "border-[#E8DEC8] bg-stone-100/80"
          : "border-[#E8DEC8] bg-white hover:border-[#C2410C]/45 hover:shadow-md"
      }`}
    >
      {/* --- Bandeau photo large en haut de la carte repas --- */}
      <div className="relative h-44 w-full overflow-hidden border-b border-[#E8DEC8] bg-[#F5EFE2] sm:h-48">
        {plat.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={plat.photo_url}
            alt={plat.nom}
            className={`h-full w-full object-cover transition duration-300 ${
              isMuted ? "opacity-55 grayscale" : ""
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-stone-400">
            <Utensils className="h-8 w-8" />
            <span className="mt-1.5 text-xs font-medium">Photo du plat</span>
          </div>
        )}

        {/* --- Pastille visuelle si le plat est indisponible ou masqué --- */}
        {!plat.disponible && (
          <span className="absolute left-3 top-3 rounded-full bg-stone-900/85 px-3 py-1 text-[11px] font-bold tracking-wide text-stone-100 shadow-sm">
            INDISPONIBLE
          </span>
        )}
        {plat.disponible && !plat.actif && (
          <span className="absolute left-3 top-3 rounded-full bg-stone-800/80 px-3 py-1 text-[11px] font-bold tracking-wide text-stone-100 shadow-sm">
            MASQUÉ DU MENU
          </span>
        )}
      </div>

      {/* --- Corps de la fiche repas (Titre, Prix, Description, Allergènes et Actions) --- */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2.5">
            <h3
              className={`text-base font-bold leading-snug ${
                isMuted ? "text-stone-500" : "text-stone-900"
              }`}
            >
              {plat.nom}
            </h3>

            <div className="flex shrink-0 items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${
                  isMuted
                    ? "bg-stone-200 text-stone-500"
                    : "bg-[#C2410C] text-white"
                }`}
              >
                {formatEuro(plat.prix_cents)}
              </span>
              {headerRight}
            </div>
          </div>

          {plat.description && (
            <p
              className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${
                isMuted ? "text-stone-400" : "text-stone-600"
              }`}
            >
              {plat.description}
            </p>
          )}

          {/* --- Liste des badges allergènes --- */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {plat.allergenes.length > 0 ? (
              plat.allergenes.map((alg) => (
                <span
                  key={alg.id}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    isMuted
                      ? "border-stone-200 bg-stone-100 text-stone-500"
                      : "border-amber-200 bg-amber-50 text-amber-900"
                  }`}
                >
                  Allergène : {alg.nom}
                </span>
              ))
            ) : (
              <span className="rounded-full border border-stone-200 bg-stone-100 px-2.5 py-0.5 text-[11px] text-stone-500">
                Allergènes : Aucun déclaré
              </span>
            )}
          </div>
        </div>

        {/* --- Zone des boutons d'action (Commander ou contrôles gérant) --- */}
        <div className="mt-4 space-y-2">{actions}</div>
      </div>
    </article>
  );
}
