"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";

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
            {/* Logo blason agrandi à 56px dans l'en-tête gérant */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-snack-payet.jpg"
              alt="Logo Snack Ti' Payet"
              className="h-14 w-14 shrink-0 rounded-full bg-[#FCF8F0] object-cover ring-2 ring-amber-200/55 shadow-sm"
            />
            <h1 className="text-base font-bold text-white sm:text-lg">
              Admin — Snack Ti&apos; Payet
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
          className={`rounded-xl py-2.5 text-center text-sm font-bold transition ${
            activeTab === "commandes"
              ? "bg-[#134E4A] text-white shadow-sm"
              : "border border-[#E8DEC8] bg-white text-stone-700 hover:bg-amber-50/50"
          }`}
        >
          Commandes ({pendingCount})
        </Link>
      </nav>
    </>
  );
}
