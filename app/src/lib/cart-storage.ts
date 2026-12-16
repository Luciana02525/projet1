import type { PanierItem } from "@/types/snack";

/** Clé de persistance locale du panier entre la carte (`/`) et `/commander`. */
const CART_KEY = "snack_payet_cart_v1";

/** Charge le panier depuis `localStorage` côté client (renvoie `[]` en SSR ou erreur). */
export function loadCart(): PanierItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PanierItem[]) : [];
  } catch {
    return [];
  }
}

/** Sauvegarde les lignes du panier dans `localStorage`. */
export function saveCart(items: PanierItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    // Ignore les erreurs de quota (ex. navigation privée restrictive)
  }
}

/** Vide complètement le panier persisté après validation ou réinitialisation. */
export function clearCart(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CART_KEY);
}

/**
 * Redimensionne et compresse une photo prise sur téléphone pour garantir un envoi rapide
 * sans dépendre d'un disque local persistant côté serveur.
 */
export function resizeImageFileToDataUrl(file: File, maxSize = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire l'image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format d'image non pris en charge."));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas indisponible."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
