"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";

interface AdminHeaderProps {
  activeTab: "plats" | "commandes";
  pendingCount: number;
}

export function AdminHeader({ activeTab, pendingCount }: AdminHeaderProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <>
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

      <nav className="mx-auto mt-4 grid max-w-3xl grid-cols-2 gap-2 px-4">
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
