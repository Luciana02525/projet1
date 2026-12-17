"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  BellOff,
  ExternalLink,
  LogOut,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useAdminOrders } from "@/components/AdminOrdersProvider";

interface AdminHeaderProps {
  activeTab: "plats" | "commandes";
  pendingCount: number;
}

/**
 * En-tête et navigation commune de l'espace gérant (vues 4 et 5).
 * Affiche le raccourci vers la vitrine, le bouton de déconnexion et les onglets Mes Plats / Commandes.
 */
export function AdminHeader({ activeTab, pendingCount }: AdminHeaderProps) {
  const router = useRouter();
  const liveOrders = useAdminOrders();
  const effectivePendingCount = liveOrders
    ? liveOrders.pendingCount
    : pendingCount;

  /** Déconnecte la session gérant puis renvoie vers la page de login. */
  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <>
      {/* --- En-tête gérant (Palette Case Créole & Logo) --- */}
      <header className="border-b border-[#0F3F3C] bg-[#134E4A] text-[#FCF8F0] shadow-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3.5">
          <div className="flex items-center gap-3">
            {/* Logo vectoriel à 80px dans l'en-tête gérant */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-snack-payet.svg"
              alt="Logo Snack Ti' Payet"
              className="h-20 w-20 shrink-0 rounded-full bg-[#FCF8F0] object-cover ring-2 ring-amber-200/65 shadow-sm"
            />
            <h1 className="text-base font-bold text-white sm:text-lg">
              Admin
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-amber-200/20 bg-[#0F3F3C] px-2.5 py-1.5 text-xs font-medium text-amber-100 hover:bg-[#0B302D]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Voir le site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-200/20 bg-[#0F3F3C] px-2.5 py-1.5 text-xs font-medium text-amber-100 hover:bg-[#0B302D]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Quitter
            </button>
          </div>
        </div>
      </header>

      {/* --- Onglets de navigation Mes Plats / Commandes --- */}
      <nav aria-label="Navigation gérant" className="mx-auto mt-4 grid max-w-3xl grid-cols-2 gap-2 px-4">
        <Link
          href="/admin"
          className={`rounded-xl py-2.5 text-center text-sm font-bold transition ${
            activeTab === "plats"
              ? "bg-[#134E4A] text-white shadow-sm"
              : "border border-[#E8DEC8] bg-white text-stone-700 hover:bg-amber-50/50"
          }`}
        >
          Mes Plats
        </Link>
        <Link
          href="/admin/commandes"
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-center text-sm font-bold transition ${
            activeTab === "commandes"
              ? "bg-[#134E4A] text-white shadow-sm"
              : "border border-[#E8DEC8] bg-white text-stone-700 hover:bg-amber-50/50"
          }`}
        >
          <span>Commandes ({effectivePendingCount})</span>
          {effectivePendingCount > 0 && (
            <span
              aria-hidden="true"
              className="h-2 w-2 animate-pulse rounded-full bg-[#F59E0B]"
            />
          )}
        </Link>
      </nav>

      {/* --- Barre de contrôle des alertes sonores et navigateur --- */}
      {liveOrders && (
        <div className="mx-auto mt-2.5 flex max-w-3xl flex-wrap items-center justify-between gap-2 px-4">
          <button
            type="button"
            onClick={() => void liveOrders.toggleSound()}
            aria-pressed={liveOrders.soundEnabled}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              liveOrders.soundEnabled
                ? "border-[#134E4A]/25 bg-white text-[#134E4A] hover:bg-amber-50/70"
                : "border-[#E8DEC8] bg-stone-100 text-stone-500 hover:bg-stone-200/70"
            }`}
          >
            {liveOrders.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#C2410C]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            {liveOrders.soundEnabled ? "Sonnerie activée" : "Sonnerie coupée"}
          </button>

          {liveOrders.browserPermission === "default" && (
            <button
              type="button"
              onClick={() => void liveOrders.requestBrowserPermission()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-950 transition hover:bg-amber-100"
            >
              <Bell className="h-3.5 w-3.5 text-[#C2410C]" />
              Activer les alertes navigateur
            </button>
          )}

          {liveOrders.browserPermission === "granted" && (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
              <Bell className="h-3.5 w-3.5" />
              Alertes navigateur actives
            </span>
          )}

          {liveOrders.browserPermission === "denied" && (
            <button
              type="button"
              disabled
              title="Réactivez les notifications dans les paramètres de votre navigateur"
              className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-[#E8DEC8] bg-stone-100 px-3 py-1.5 text-xs font-medium text-stone-400"
            >
              <BellOff className="h-3.5 w-3.5" />
              Alertes bloquées par le navigateur
            </button>
          )}
        </div>
      )}
    </>
  );
}
