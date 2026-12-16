"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Plus, ShoppingBag } from "lucide-react";
import { OrderForm } from "@/components/OrderForm";
import { PlatCard } from "@/components/PlatCard";
import { clearCart, loadCart, saveCart } from "@/lib/cart-storage";
import { formatEuro } from "@/lib/format";
import type { PanierItem, Plat } from "@/types/snack";

interface ClientMenuProps {
  initialPlats: Plat[];
}

/**
 * Menu public du snack traiteur (responsive : Mobile 1A, Tablette 1B, PC 1C).
 * Gère le panier local dans `localStorage` sans rechargement de page.
 */
export function ClientMenu({ initialPlats }: ClientMenuProps) {
  const [items, setItems] = useState<PanierItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(loadCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveCart(items);
  }, [items, hydrated]);

  function handleAddPlat(plat: Plat) {
    if (!plat.disponible) return;
    setItems((prev) => {
      const existing = prev.find((i) => i.platId === plat.id);
      if (existing) {
        return prev.map((i) =>
          i.platId === plat.id ? { ...i, quantite: i.quantite + 1 } : i,
        );
      }
      return [
        ...prev,
        {
          platId: plat.id,
          nom: plat.nom,
          prix_cents: plat.prix_cents,
          quantite: 1,
        },
      ];
    });
  }

  function handleUpdateQty(platId: number, delta: number) {
    setItems((prev) =>
      prev
        .map((i) =>
          i.platId === platId ? { ...i, quantite: i.quantite + delta } : i,
        )
        .filter((i) => i.quantite > 0),
    );
  }

  function handleClear() {
    setItems([]);
    clearCart();
  }

  const totalCount = items.reduce((sum, i) => sum + i.quantite, 0);
  const totalCents = items.reduce(
    (sum, i) => sum + i.prix_cents * i.quantite,
    0,
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* --- En-tête client (Mobile 1A / Tablette 1B / PC 1C) --- */}
      <header className="bg-slate-900 text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-lg font-bold tracking-tight sm:text-xl">
              Snack Traiteur M. PAYET
            </h1>
            <p className="text-xs text-slate-300">
              Barquettes du midi • Fermeture à 14h00
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-amber-300 sm:text-sm">
            <Clock className="h-4 w-4 shrink-0" />
            <span>Commandes du midi : 10h00 - 11h00</span>
          </div>
        </div>
      </header>

      {/* --- Liste des plats du jour et panier latéral PC --- */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-28 pt-5 sm:px-6 lg:pb-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Plats du jour (3 à 4 caris / jour)
          </h2>
        </div>

        <div className="lg:grid lg:grid-cols-[1fr_380px] lg:items-start lg:gap-7">
          {/* Liste / Grille responsive : 1 col mobile (1A), 2 cols tablette & PC (1B/1C) */}
          {initialPlats.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Aucun plat affiché pour le moment. Revenez bientôt !
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {initialPlats.map((plat) => {
                const inCart = items.find((i) => i.platId === plat.id);
                return (
                  <PlatCard
                    key={plat.id}
                    plat={plat}
                    actions={
                      plat.disponible ? (
                        <button
                          type="button"
                          onClick={() => handleAddPlat(plat)}
                          className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-900 active:scale-[0.99]"
                        >
                          <Plus className="h-4 w-4" />
                          <span>
                            Commander
                            {inCart ? ` (${inCart.quantite} dans le panier)` : ""}
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="w-full cursor-not-allowed rounded-lg bg-slate-200 px-4 py-2.5 text-sm font-bold text-slate-500"
                        >
                          INDISPONIBLE
                        </button>
                      )
                    }
                  />
                );
              })}
            </div>
          )}

          {/* Panneau panier lateral sur PC (Vue 1C) */}
          <aside className="hidden lg:sticky lg:top-6 lg:block">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between bg-slate-900 px-4 py-3.5 text-white">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <ShoppingBag className="h-4 w-4 text-amber-300" />
                  <span>Mon Panier ({totalCount})</span>
                </div>
                <span className="text-sm font-bold text-amber-300">
                  {formatEuro(totalCents)}
                </span>
              </div>
              <div className="p-4">
                <OrderForm
                  items={items}
                  onUpdateQty={handleUpdateQty}
                  onClearCart={handleClear}
                />
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* --- Pied de page avec accès discret gérant --- */}
      <footer className="pb-24 pt-2 text-center lg:border-t lg:border-slate-200 lg:bg-slate-100 lg:py-4">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span className="text-[11px] text-slate-400">
            Snack Traiteur M. PAYET • Retrait le midi (fermeture 14h00)
          </span>
          <Link
            href="/admin/login"
            className="text-[11px] text-slate-400 transition hover:text-slate-600"
          >
            Snack Traiteur • Accès gérant
          </Link>
        </div>
      </footer>

      {/* --- Barre panier fixe en bas d'écran (Mobile 1A & Tablette 1B) --- */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-800 bg-slate-900 px-4 py-3 text-white shadow-lg lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-amber-300" />
            <div>
              <p className="text-sm font-bold">
                Panier ({totalCount}) — {formatEuro(totalCents)}
              </p>
              <p className="text-[11px] text-slate-300">
                {totalCount === 0
                  ? "Choisissez un plat ci-dessus"
                  : "Paiement sur place au retrait"}
              </p>
            </div>
          </div>

          <Link
            href="/commander"
            aria-disabled={totalCount === 0}
            className={`rounded-lg px-4 py-2.5 text-sm font-bold transition ${
              totalCount > 0
                ? "bg-white text-slate-900 hover:bg-amber-100"
                : "pointer-events-none bg-slate-700 text-slate-400"
            }`}
          >
            Finaliser
          </Link>
        </div>
      </div>
    </div>
  );
}
