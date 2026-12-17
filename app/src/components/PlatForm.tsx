"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Camera, Plus } from "lucide-react";
import { resizeImageFileToDataUrl } from "@/lib/cart-storage";
import type { Allergene, Plat } from "@/types/snack";

interface PlatFormProps {
  initialPlat?: Plat;
  initialAllergenes: Allergene[];
}

/**
 * Formulaire de création et modification d'une fiche repas (vue 4A).
 * Permet la prise de photo compressée, l'ajout d'allergènes à la volée et l'annulation.
 */
export function PlatForm({ initialPlat, initialAllergenes }: PlatFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialPlat);

  const [nom, setNom] = useState(initialPlat?.nom ?? "");
  const [prixEuros, setPrixEuros] = useState(
    initialPlat ? (initialPlat.prix_cents / 100).toFixed(2) : "",
  );
  const [description, setDescription] = useState(initialPlat?.description ?? "");
  const [photoUrl, setPhotoUrl] = useState(initialPlat?.photo_url ?? "");

  const [allergenes, setAllergenes] = useState<Allergene[]>(initialAllergenes);
  const [selectedAllergeneIds, setSelectedAllergeneIds] = useState<number[]>(
    initialPlat?.allergenes.map((a) => a.id) ?? [],
  );
  const [newAllergeneNom, setNewAllergeneNom] = useState("");
  const [addingAllergene, setAddingAllergene] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      setPhotoUrl(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de charger la photo.",
      );
    }
  }

  function toggleAllergene(id: number) {
    setSelectedAllergeneIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  async function handleAddAllergene() {
    const clean = newAllergeneNom.trim();
    if (!clean) return;
    setAddingAllergene(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/allergenes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nom: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'ajouter cet allergène.");
        return;
      }
      const created = data.allergene as Allergene;
      setAllergenes((prev) =>
        prev.some((a) => a.id === created.id)
          ? prev
          : [...prev, created].sort((a, b) => a.nom.localeCompare(b.nom, "fr")),
      );
      setSelectedAllergeneIds((prev) =>
        prev.includes(created.id) ? prev : [...prev, created.id],
      );
      setNewAllergeneNom("");
    } catch {
      setError("Erreur réseau lors de l'ajout d'allergène.");
    } finally {
      setAddingAllergene(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const url = isEdit
        ? `/api/admin/plats/${initialPlat!.id}`
        : "/api/admin/plats";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nom,
          prix_euros: Number(prixEuros.replace(",", ".")),
          description,
          photo_url: photoUrl,
          allergene_ids: selectedAllergeneIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'enregistrer le plat.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Erreur réseau lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FCF8F0] pb-10">
      {/* --- En-tête formulaire fiche repas (vue 4A) --- */}
      <header className="border-b border-[#0F3F3C] bg-[#134E4A] text-[#FCF8F0] shadow-md">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200/20 bg-[#0F3F3C] px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-[#0B302D]"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Link>
            <h1 className="text-base font-bold text-white sm:text-lg">
              {isEdit ? "Modifier la fiche repas" : "Nouvelle fiche repas"}
            </h1>
          </div>
          {/* Logo blason agrandi à 56px dans l'en-tête du formulaire repas */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-snack-payet.jpg"
            alt="Logo Snack Ti' Payet"
            className="h-14 w-14 shrink-0 rounded-full bg-[#FCF8F0] object-cover ring-2 ring-amber-200/55 shadow-sm"
          />
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 pt-5">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-[#E8DEC8] bg-white p-5 shadow-sm"
        >
          {/* Photo prise sur téléphone / fichier */}
          <div>
            <span className="block text-xs font-bold text-stone-700">
              Photo du plat
            </span>
            <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E8DEC8] bg-[#FCF8F0] p-4 text-center hover:border-[#C2410C]/50">
              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoUrl}
                  alt="Aperçu du plat"
                  className="mb-2 h-36 w-full rounded-lg object-cover"
                />
              ) : (
                <Camera className="mb-1.5 h-7 w-7 text-[#C2410C]" />
              )}
              <span className="text-xs font-semibold text-stone-700">
                {photoUrl
                  ? "Changer la photo"
                  : "+ Prendre / Choisir une photo"}
              </span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>
            {photoUrl && (
              <button
                type="button"
                onClick={() => setPhotoUrl("")}
                className="mt-1 text-xs text-stone-500 underline hover:text-red-600"
              >
                Retirer la photo
              </button>
            )}
          </div>

          {/* Nom & Prix */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_130px]">
            <div>
              <label
                htmlFor="plat_nom"
                className="block text-xs font-bold text-stone-700"
              >
                Nom du plat *
              </label>
              <input
                id="plat_nom"
                type="text"
                required
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Ex : Rougaille saucisse"
                className="mt-1 w-full rounded-lg border border-[#E8DEC8] bg-white px-3 py-2 text-sm text-stone-900 focus:border-[#C2410C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="plat_prix"
                className="block text-xs font-bold text-stone-700"
              >
                Prix (€) *
              </label>
              <input
                id="plat_prix"
                type="text"
                inputMode="decimal"
                required
                value={prixEuros}
                onChange={(e) => setPrixEuros(e.target.value)}
                placeholder="8.00"
                className="mt-1 w-full rounded-lg border border-[#E8DEC8] bg-white px-3 py-2 text-sm text-stone-900 focus:border-[#C2410C] focus:outline-none"
              />
            </div>
          </div>

          {/* Description facultative */}
          <div>
            <label
              htmlFor="plat_desc"
              className="block text-xs font-bold text-stone-700"
            >
              Description (facultatif)
            </label>
            <textarea
              id="plat_desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex : Riz blanc, grains, piment à part..."
              className="mt-1 w-full rounded-lg border border-[#E8DEC8] bg-white px-3 py-2 text-sm text-stone-900 focus:border-[#C2410C] focus:outline-none"
            />
          </div>

          {/* Allergènes + ajout de nouvel allergène (Vue 4A) */}
          <div className="space-y-2.5 border-t border-[#E8DEC8] pt-3">
            <span className="block text-xs font-bold text-stone-900">
              Allergènes
            </span>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {allergenes.map((alg) => (
                <label
                  key={alg.id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#E8DEC8] bg-[#FCF8F0] px-2.5 py-2 text-xs text-stone-800 hover:bg-amber-50"
                >
                  <input
                    type="checkbox"
                    checked={selectedAllergeneIds.includes(alg.id)}
                    onChange={() => toggleAllergene(alg.id)}
                    className="h-4 w-4 rounded border-[#E8DEC8] accent-[#C2410C]"
                  />
                  <span className="truncate font-medium">{alg.nom}</span>
                </label>
              ))}
            </div>

            <div className="pt-1">
              <label
                htmlFor="nouvel_allergene"
                className="block text-xs text-stone-600"
              >
                Ajouter un nouvel allergène :
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="nouvel_allergene"
                  type="text"
                  value={newAllergeneNom}
                  onChange={(e) => setNewAllergeneNom(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleAddAllergene();
                    }
                  }}
                  placeholder="Ex : Moutarde, Céleri..."
                  className="min-w-0 flex-1 rounded-lg border border-[#E8DEC8] bg-white px-3 py-2 text-xs text-stone-900 focus:border-[#C2410C] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={addingAllergene || !newAllergeneNom.trim()}
                  onClick={handleAddAllergene}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#134E4A] px-3 py-2 text-xs font-bold text-white hover:bg-[#0F3F3C] disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Ajouter
                </button>
              </div>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          {/* Enregistrer + Annuler (Vue 4A) */}
          <div className="space-y-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#C2410C] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#9A3412] disabled:bg-stone-300 disabled:text-stone-500"
            >
              {saving ? "Enregistrement..." : "Enregistrer le plat"}
            </button>

            <Link
              href="/admin"
              className="block w-full rounded-xl border border-[#E8DEC8] bg-white px-4 py-2.5 text-center text-sm font-bold text-stone-700 transition hover:bg-[#FCF8F0]"
            >
              {isEdit ? "Annuler la modification" : "Annuler l'ajout du plat"}
            </Link>
          </div>

          <p className="text-center text-[11px] text-stone-400">
            Aucun champ de quantité / stock requis.
          </p>
        </form>
      </main>
    </div>
  );
}
