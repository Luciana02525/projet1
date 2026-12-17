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
    <div className="min-h-screen bg-[#FCF8F0]">
      {/* --- En-tête navigation retour --- */}
      <header className="border-b border-[#0F3F3C] bg-[#134E4A] text-[#FCF8F0] shadow-md">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200/20 bg-[#0F3F3C] px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-[#0B302D]"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Link>
            <h1 className="text-base font-bold text-white sm:text-lg">
              Finaliser ma commande
            </h1>
          </div>
          {/* Logo vectoriel à 64px pour garder l'équilibre et la lisibilité dans l'en-tête secondaire */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-snack-payet.svg"
            alt="Logo Snack Ti' Payet"
            className="h-16 w-16 shrink-0 rounded-full bg-[#FCF8F0] object-cover ring-2 ring-amber-200/65 shadow-sm"
          />
        </div>
      </header>

      {/* --- Formulaire de finalisation et lien de retour si panier vide --- */}
      <main className="mx-auto max-w-xl px-4 py-6">
        <div className="rounded-2xl border border-[#E8DEC8] bg-white p-4 shadow-sm sm:p-6">
          <OrderForm
            items={items}
            onUpdateQty={handleUpdateQty}
            onClearCart={handleClear}
          />
          {items.length === 0 && (
            <div className="mt-4 text-center">
              <Link
                href="/"
                className="text-sm font-semibold text-[#C2410C] underline hover:text-[#9A3412]"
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
