# Snack Ti' Payet (M. PAYET) — Plateforme de commande du midi

Application web de prise de commandes de repas traditionnels de La Réunion (*caris au feu de bois, rougaille saucisse, poisson capitaine frit*), conçue pour fluidifier le service du midi de **M. PAYET** (~200 repas/jour, pic téléphonique de **10h00 à 11h00**, fermeture à **14h00**).

![Logo Snack Ti' Payet](./app/public/images/logo-snack-payet.svg)

---

## Aperçu rapide

* **Côté client (`/`, `/commander`)** :
  * Menu responsive **Mobile (`1A`)**, **Tablette (`1B`)** et **PC (`1C`)** aux couleurs *Case Créole & Épices* (`#134E4A`, `#C2410C`, `#FCF8F0`).
  * Fiches repas claires : photo, nom, prix, description optionnelle, **liste des allergènes** et pastille `INDISPONIBLE` si les barquettes sont épuisées.
  * Panier local persisté (`localStorage`), saisie rapide nom + téléphone, **consentement RGPD obligatoire**, et récapitulatif partageable sur **WhatsApp** (`wa.me`).
* **Côté gérant (`/admin/login`, `/admin`, `/admin/commandes`)** :
  * Accès discret depuis le pied de page public, sécurisé par cookie `HttpOnly` signé (`HMAC-SHA256`) et mot de passe haché (`scrypt`).
  * **Gestion sans calcul numérique de stock** : deux bascules en 1 clic par plat (**`Actif / Pas actif`** et **`Passer en INDISPONIBLE / Remettre DISPONIBLE`**).
  * Création / modification des fiches repas avec prise de photo compressée côté navigateur et **ajout d'allergènes à la volée**.
  * Suivi des commandes avec actualisation automatique toutes les 10 secondes et validation en 1 clic (`en_attente` → `validee`).

---

## Stack technique

| Couche | Technologie | Version / Détail |
| :--- | :--- | :--- |
| **Framework Web** | Next.js (App Router) + React | `next ^15.3.3`, `react ^19.1.0` |
| **Langage** | TypeScript (`strict: true`) | `typescript ^5.8.3` |
| **Styles & Icônes** | Tailwind CSS v4 + Lucide React | `tailwindcss ^4.1.8`, `lucide-react ^0.511.0` |
| **Base de données** | PostgreSQL managé (**Neon**) | Driver natif `pg ^8.16.0` (requêtes paramétrées) |
| **Hébergement** | **Vercel** (CI/CD Git) | `Root Directory`: `app` |
| **Conteneurisation** | **Docker** | `Dockerfile` (`node:22-alpine`, `output: "standalone"`) & `compose.yaml` |

---

## Documentation du projet

Toute la documentation (de l'étude métier jusqu'à l'architecture technique) est centralisée dans [`docs/`](./docs/) :

1. [`docs/01-cadrage.md`](./docs/01-cadrage.md) — Cadrage initial du besoin et analyse SWOT ([questionnaire source](./docs/01-cadrage_questionnaire.md)).
2. [`docs/02-compte-rendu.md`](./docs/02-compte-rendu.md) — Compte rendu priorisé de l'entretien client avec M. PAYET.
3. [`docs/03-utilisateur.md`](./docs/03-utilisateur.md) — Personas (*Robert*, *TECHER*, *Jacarandas*), cartes d'empathie, parcours clients et benchmark.
4. [`docs/04-specifications.md`](./docs/04-specifications.md) — Cas d'utilisation, User Stories et spécifications fonctionnelles.
5. [`docs/05-specs-techniques.md`](./docs/05-specs-techniques.md) — Choix de stack, modèle logique PostgreSQL et contraintes budget/hébergement.
6. [`docs/06-maquette.md`](./docs/06-maquette.md) — Lien Figma, schéma de navigation et inventaire des écrans ([SVG local](./docs/wireframes/snack-traiteur-wireframes.svg)).
7. **[`docs/07-documentation-projet.md`](./docs/07-documentation-projet.md)** — **Documentation complète de référence** (architecture détaillée, API HTTP, schéma SQL Neon, sécurité/RGPD, exploitation Vercel/Docker et guide d'utilisation M. PAYET).

---

## Démarrage rapide en local

Toutes les commandes applicatives s'exécutent depuis le dossier `app/` :

```bash
cd app
npm install
cp .env.example .env
npm run dev
```

Puis ouvrir dans le navigateur :
* **Menu client** : `http://localhost:3000`
* **Espace gérant** : `http://localhost:3000/admin/login` (identifiants initiaux définis par `ADMIN_USERNAME` et `ADMIN_PASSWORD` dans `.env`, par défaut `payet` / `snackpayet`)

### Vérifications avant livraison

```bash
cd app
npx tsc --noEmit
npm run lint
npm run build
```

> Pour les détails d'architecture, la liste complète des routes API, le schéma SQL et les procédures Vercel / Neon / Docker, consulter [`docs/07-documentation-projet.md`](./docs/07-documentation-projet.md).
