# Snack Ti' Payet (M. PAYET) — Application de commande

Application web **Next.js 15 (App Router, React 19, TypeScript, Tailwind CSS v4)** connectée à **Neon PostgreSQL**, déployable sur **Vercel** et conteneurisable avec **Docker**.

> Documentation complète du projet (architecture, API HTTP, schéma SQL, sécurité/RGPD et guide gérant) : [`../docs/07-documentation-projet.md`](../docs/07-documentation-projet.md).

## Fonctionnalités implémentées

- **Menu client multi-plateforme** (`/`, vues `1A` Mobile, `1B` Tablette, `1C` PC) : affichage des plats actifs du jour avec photo, prix, description optionnelle, **liste des allergènes** et pastille `INDISPONIBLE`.
- **Gestion sans calcul de stock numérique** (`/admin`) : deux actions en 1 clic par plat (**`Actif / Pas actif`** pour afficher ou masquer sur la carte du jour, et **`Passer en INDISPONIBLE` / `Remettre DISPONIBLE`** pour les barquettes).
- **Horaires affichés** (`10h00 - 11h00`, fermeture `14h00`) sans blocage strict des commandes.
- **Panier local & Commande** (`/commander` sur mobile/tablette, panneau latéral sur PC) : conservation dans `localStorage`, consentement RGPD obligatoire, numéro de commande (`#1`, `#2`...) et **partage WhatsApp sans API payante** (`wa.me`).
- **Espace gérant sécurisé** (`/admin/login` via lien discret en bas de page) :
  - Gestion des plats (`/admin`)
  - Création / modification de fiche repas avec photo compressée côté navigateur, allergènes et **ajout d'un nouvel allergène à la volée** (`/admin/plats/nouveau`, `/admin/plats/[id]`)
  - Suivi en direct (actualisation auto toutes les 10s) et validation des commandes (`en_attente` → `validee`) (`/admin/commandes`)

---

## 1. Configurer Neon PostgreSQL

1. Crée un projet sur [Neon](https://neon.tech) (ou lie un projet existant via `app/neon.ts`).
2. Copie la chaîne **Pooled connection** (`postgresql://...@ep-...-pooler...neon.tech/neondb?sslmode=require`).
3. Dans `app/`, crée `.env` à partir de `.env.example` :

```bash
cp .env.example .env
```

4. Renseigne `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_USERNAME` et `ADMIN_PASSWORD`.

> **Initialisation automatique** : les tables (`allergenes`, `plats`, `plat_allergenes`, `commandes`, `commande_lignes`, `gerants`) et le jeu initial (7 allergènes, 4 plats d'exemple et le compte gérant) sont créés automatiquement au premier accès via `ensureDbReady()`.

---

## 2. Lancer en local avec Node.js

```bash
cd app
npm install
npm run dev
```

* Menu client : `http://localhost:3000`
* Espace gérant : `http://localhost:3000/admin/login`

### Contrôles qualité

```bash
cd app
npx tsc --noEmit
npm run lint
npm run build
```

---

## 3. Déployer sur Vercel

1. Pousse le dépôt sur GitHub.
2. Sur [Vercel](https://vercel.com), importe le projet avec **Root Directory** = `app`.
3. Ajoute les variables d'environnement (`DATABASE_URL`, `SESSION_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, et optionnellement `NEXT_PUBLIC_WHATSAPP_PHONE`).
4. Déploie.
