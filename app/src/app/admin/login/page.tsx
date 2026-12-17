"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";

/**
 * Page de connexion réservée à M. PAYET (`/admin/login` — vue 3).
 * Accessible depuis le lien discret en bas du menu client.
 */
export default function AdminLoginPage() {
  const router = useRouter();
  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifiant, motDePasse }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Connexion impossible.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FCF8F0]">
      {/* --- En-tête espace gérant --- */}
      <header className="border-b border-[#0F3F3C] bg-[#134E4A] text-[#FCF8F0] shadow-md">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            {/* Logo blason agrandi à 56px sur la page de connexion gérant */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-snack-payet.jpg"
              alt="Logo Snack Ti' Payet"
              className="h-14 w-14 shrink-0 rounded-full bg-[#FCF8F0] object-cover ring-2 ring-amber-200/55 shadow-sm"
            />
            <h1 className="text-base font-bold text-white">
              Espace Gérant — Snack Ti&apos; Payet
            </h1>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-lg border border-amber-200/20 bg-[#0F3F3C] px-2.5 py-1.5 text-xs font-medium text-amber-100 hover:bg-[#0B302D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Menu client
          </Link>
        </div>
      </header>

      {/* --- Carte formulaire de connexion --- */}
      <main className="mx-auto max-w-md px-4 py-10">
        <div className="rounded-2xl border border-[#E8DEC8] bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#134E4A] text-amber-200">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900">Connexion</h2>
              <p className="text-xs text-stone-500">
                Gestion des plats et commandes du midi
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="identifiant"
                className="block text-xs font-semibold text-stone-700"
              >
                Identifiant
              </label>
              <input
                id="identifiant"
                type="text"
                required
                autoComplete="username"
                value={identifiant}
                onChange={(e) => setIdentifiant(e.target.value)}
                placeholder="payet"
                className="mt-1 w-full rounded-lg border border-[#E8DEC8] bg-white px-3 py-2.5 text-sm text-stone-900 focus:border-[#C2410C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="mot_de_passe"
                className="block text-xs font-semibold text-stone-700"
              >
                Mot de passe
              </label>
              <input
                id="mot_de_passe"
                type="password"
                required
                autoComplete="current-password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-lg border border-[#E8DEC8] bg-white px-3 py-2.5 text-sm text-stone-900 focus:border-[#C2410C] focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#C2410C] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#9A3412] disabled:bg-stone-300 disabled:text-stone-500"
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
