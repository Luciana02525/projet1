# Snack Traiteur (M. PAYET) — Application de commande

Application web **Next.js (App Router, TypeScript, Tailwind CSS)** connectée à **Neon PostgreSQL**, déployable gratuitement sur **Vercel** et conteneurisable avec **Docker**.

## Fonctionnalités principales

- **Menu client multi-plateforme** (`1A` Mobile, `1B` Tablette, `1C` PC) avec recherche, filtre par disponibilité, photo du plat, prix et **liste obligatoire des allergènes**.
- **Gestion sans calcul de stock numérique** : le gérant utilise uniquement deux boutons 1-clic par plat (`Actif / Inactif` pour la carte du jour, et `Passer en INDISPONIBLE / Remettre DISPONIBLE` pour les barquettes).
- **Horaires affichés** (`10h00 - 11h00` recommandé, fermeture 14h00) sans blocage strict.
- **Panier local & Commande** avec consentement RGPD pour le numéro de téléphone, numéro de retrait (`#042`), et **partage WhatsApp gratuit** (`wa.me`).
- **Espace gérant sécurisé** (`/admin/login` via lien discret en bas de page) :
  - Gestion des plats (`/admin`)
  - Création / modification de fiche repas avec photo, allergènes et **ajout d'un nouvel allergène à la volée** (`/admin/plats/nouveau`, `/admin/plats/[id]`)
  - Validation des commandes en 1 clic (`EN ATTENTE` → `PRÊTE` → `RETIRÉE`) (`/admin/commandes`)

---

## 1. Configurer Neon PostgreSQL (gratuit)

1. Crée un compte sur [Neon](https://neon.tech) et un nouveau projet (ex. `snack-traiteur`, région Europe la plus proche).
2. Dans le tableau de bord Neon, clique sur **Connect** et copie la chaîne **Pooled connection** (format `postgresql://...@ep-...-pooler...neon.tech/neondb?sslmode=require`).
3. Dans le dossier `app/`, crée un fichier `.env` à partir de `.env.example` :

```bash
cp .env.example .env
```

4. Colle ton URL Neon dans `DATABASE_URL` et choisis un `SESSION_SECRET` et un `ADMIN_PASSWORD`.

> **Initialisation automatique** : les tables (`allergenes`, `plats`, `plat_allergenes`, `commandes`, `commande_lignes`, `gerants`) et les données initiales (7 allergènes, 4 carris/plats d'exemple et le compte gérant `payet`) sont créées automatiquement au premier accès à l'application.

---

## 2. Lancer en local avec Node.js

```bash
cd app
npm install
npm run dev
```

Puis ouvre :
- Client : [http://localhost:3000](http://localhost:3000)
- Gérant : [http://localhost:3000/admin/login](http://localhost:3000/admin/login) (identifiants par défaut définis dans `.env` : `payet` / `snackpayet`)

---

## 3. Déployer sur Vercel

1. Pousse le dépôt sur GitHub / GitLab.
2. Sur [Vercel](https://vercel.com), importe le projet et configure **Root Directory** = `app`.
3. Ajoute les variables d'environnement dans **Settings → Environment Variables** :
   - `DATABASE_URL` (ton URL Neon Pooled)
   - `SESSION_SECRET`
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `NEXT_PUBLIC_WHATSAPP_PHONE` (optionnel)
4. Clique sur **Deploy**.

---

## 4. Lancer avec Docker (optionnel)

```bash
cd app
docker compose up --build
```
