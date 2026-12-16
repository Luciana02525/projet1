"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OrderForm } from "@/components/OrderForm";
import { clearCart, loadCart, saveCart } from "@/lib/cart-storage";
import type { PanierItem } from "@/types/snack";

/**
 * Page de finalisation du panier (`/commander` — vue 2 Mobile & Tablette).
 * Lit le panier conservé dans `localStorage` et affiche le formulaire de commande.
 */
export default function CommanderPage() {
  const [items, setItems] = useState<PanierItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(loadCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveCart(items);
  }, [items, hydrated]);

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

  return (
    <div className="min-h-screen bg-slate-50">
      {/* --- En-tête navigation retour --- */}
      <header className="bg-slate-900 text-white shadow-sm">
        <div className="mx-auto flex max-w-xl items-center gap-3 px-4 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>
          <h1 className="text-base font-bold sm:text-lg">
            Finaliser ma commande
          </h1>
        </div>
      </header>

      {/* --- Formulaire de finalisation et lien de retour si panier vide --- */}
      <main className="mx-auto max-w-xl px-4 py-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <OrderForm
            items={items}
            onUpdateQty={handleUpdateQty}
            onClearCart={handleClear}
          />
          {items.length === 0 && (
            <div className="mt-4 text-center">
              <Link
                href="/"
                className="text-sm font-semibold text-amber-700 underline hover:text-amber-800"
              >
                Revenir au menu du jour
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
