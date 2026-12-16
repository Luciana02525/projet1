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
      {/* --- En-tête gérant --- */}
      <header className="bg-slate-900 text-white shadow-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-4">
          <h1 className="text-base font-bold sm:text-lg">
            Admin — Snack Traiteur
          </h1>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Voir le site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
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
          className={`rounded-lg py-2.5 text-center text-sm font-bold transition ${
            activeTab === "plats"
              ? "bg-slate-800 text-white shadow-sm"
              : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          Mes Plats
        </Link>
        <Link
          href="/admin/commandes"
          className={`rounded-lg py-2.5 text-center text-sm font-bold transition ${
            activeTab === "commandes"
              ? "bg-slate-800 text-white shadow-sm"
              : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          Commandes ({pendingCount})
        </Link>
      </nav>
    </>
  );
}
