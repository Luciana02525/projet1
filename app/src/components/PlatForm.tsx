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
    <div className="min-h-screen bg-slate-50 pb-10">
      {/* --- En-tête formulaire fiche repas (vue 4A) --- */}
      <header className="bg-slate-900 text-white shadow-sm">
        <div className="mx-auto flex max-w-xl items-center gap-3 px-4 py-4">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>
          <h1 className="text-base font-bold sm:text-lg">
            {isEdit ? "Modifier la fiche repas" : "Nouvelle fiche repas"}
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 pt-5">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          {/* Photo prise sur téléphone / fichier */}
          <div>
            <span className="block text-xs font-bold text-slate-700">
              Photo du plat
            </span>
            <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center hover:border-slate-400">
              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoUrl}
                  alt="Aperçu du plat"
                  className="mb-2 h-36 w-full rounded-lg object-cover"
                />
              ) : (
                <Camera className="mb-1.5 h-7 w-7 text-slate-500" />
              )}
              <span className="text-xs font-semibold text-slate-700">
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
                className="mt-1 text-xs text-slate-500 underline hover:text-red-600"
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
                className="block text-xs font-bold text-slate-700"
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
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="plat_prix"
                className="block text-xs font-bold text-slate-700"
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
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Description facultative */}
          <div>
            <label
              htmlFor="plat_desc"
              className="block text-xs font-bold text-slate-700"
            >
              Description (facultatif)
            </label>
            <textarea
              id="plat_desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex : Riz blanc, grains, piment à part..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          {/* Allergènes + ajout de nouvel allergène (Vue 4A) */}
          <div className="space-y-2.5 border-t border-slate-200 pt-3">
            <span className="block text-xs font-bold text-slate-900">
              Allergènes
            </span>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {allergenes.map((alg) => (
                <label
                  key={alg.id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800 hover:bg-slate-100"
                >
                  <input
                    type="checkbox"
                    checked={selectedAllergeneIds.includes(alg.id)}
                    onChange={() => toggleAllergene(alg.id)}
                    className="h-4 w-4 rounded border-slate-300 accent-slate-900"
                  />
                  <span className="truncate font-medium">{alg.nom}</span>
                </label>
              ))}
            </div>

            <div className="pt-1">
              <label
                htmlFor="nouvel_allergene"
                className="block text-xs text-slate-600"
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
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={addingAllergene || !newAllergeneNom.trim()}
                  onClick={handleAddAllergene}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-xs font-bold text-white hover:bg-slate-900 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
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
              className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:bg-slate-400"
            >
              {saving ? "Enregistrement..." : "Enregistrer le plat"}
            </button>

            <Link
              href="/admin"
              className="block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              {isEdit ? "Annuler la modification" : "Annuler l'ajout du plat"}
            </Link>
          </div>

          <p className="text-center text-[11px] text-slate-400">
            Aucun champ de quantité / stock requis.
          </p>
        </form>
      </main>
    </div>
  );
}
