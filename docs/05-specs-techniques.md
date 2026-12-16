# Spécifications techniques — Snack Traiteur (M. PAYET)

Ce document décrit la stack technique, l'architecture, l'hébergement et les contraintes techniques retenues pour le projet, en cohérence avec le [cadrage (01-cadrage.md)](./01-cadrage.md), les [spécifications fonctionnelles (04-specifications.md)](./04-specifications.md) et les [wireframes (snack-traiteur-wireframes.svg)](./wireframes/snack-traiteur-wireframes.svg).

---

## 1. Stack technique retenue

| Couche | Technologie | Rôle dans le projet |
| :--- | :--- | :--- |
| **Hébergement** | **Vercel** | Hébergement et déploiement continu (CI/CD via Git) de l'application web. |
| **Framework Web** | **Next.js** | Interface utilisateur responsive (Mobile `1A`, Tablette `1B`, PC `1C`, Admin `3`/`4`/`4A`/`5`) + logique applicative (Server Actions / API Routes). |
| **Langages** | **JavaScript / TypeScript** + **PHP** | **TypeScript / JavaScript** pour Next.js (front-end et routes Node.js) ; **PHP** pour d'éventuels services API / traitements back-end dédiés (voir section 2). |
| **Runtime serveur** | **Node.js** | Exécution de Next.js en développement, en build et en production (Vercel / Docker). |
| **Style / UI** | **Tailwind CSS** | Mise en forme rapide, légère et responsive (mobile-first, tablette, desktop). |
| **Base de données** | **PostgreSQL (Neon)** | Stockage relationnel serverless managé (plats, allergènes, commandes, accès gérant), compatible avec Vercel et PHP (`pdo_pgsql`). |
| **Conteneurisation** | **Docker** | Portabilité de l'environnement (local et migration éventuelle) via `Dockerfile` et `docker-compose.yml`. |

---

## 2. Architecture et articulation Next.js / PHP / Vercel

* **Application principale (Next.js + Node.js + Tailwind CSS sur Vercel) :**
  * Génère les écrans clients (`1A`, `1B`, `1C`, `2`) et les écrans d'administration de M. PAYET (`3`, `4`, `4A`, `5`).
  * Communique en HTTPS avec la base **PostgreSQL Neon** via la variable d'environnement `DATABASE_URL`.
* **Place de PHP dans l'architecture :**
  * Next.js (Node.js) et PHP utilisent deux moteurs d'exécution distincts : Next.js gère déjà nativement le front-end et les routes serveur sur Vercel.
  * Si **PHP** est utilisé en complément (par exemple pour une API REST dédiée ou un module back-end séparé), il doit être exécuté dans un **service/conteneur dédié** (ex. `php:8.3-apache` ou `dunglas/frankenphp` avec l'extension `pdo_pgsql`) connecté à la **même base PostgreSQL Neon**, puis appelé en HTTP/JSON par Next.js.
  * *Alternative :* si tout le back-end est géré directement dans Next.js (API Routes / Server Actions en TypeScript), PHP reste optionnel ou réservé à un déploiement alternatif.

---

## 3. Base de données PostgreSQL (Neon) — Schéma logique

Le modèle respecte la règle métier de M. PAYET : **aucun calcul numérique de stock ou de quantité de barquettes**, uniquement des statuts booléens alignés sur l'écran `4` des wireframes.

* **`plats`**
  * `id`, `nom`, `prix`, `description` *(facultative)*, `photo_url`, `actif` *(booléen : affiché ou masqué via « Actif / Pas actif »)*, `disponible` *(booléen : « Disponible » ou « Indisponible » en 1 clic)*, `created_at`
* **`allergenes`**
  * `id`, `nom` *(alimenté par une liste de base + ajout dynamique de nouveaux allergènes depuis la vue `4A`)*
* **`plat_allergenes`**
  * `plat_id`, `allergene_id` *(relation N–N)*
* **`commandes`**
  * `id`, `nom_client`, `telephone_client`, `consentement_rgpd` *(booléen)*, `statut` *(`en_attente` / `validee`)*, `created_at`
* **`commande_lignes`**
  * `id`, `commande_id`, `plat_id`, `quantite`, `prix_unitaire`
* **`gerants`**
  * `id`, `identifiant`, `mot_de_passe_hash`

---

## 4. Contraintes d'hébergement, budget et stockage

### Budget (≤ 400 €) et conditions Vercel
* **Neon (PostgreSQL) :** l'offre gratuite permet de démarrer sans abonnement mensuel fixe tout en conservant les données hors du conteneur éphémère.
* **Vercel — point de vigilance commercial :**
  * Le plan gratuit **Vercel Hobby** convient pour les phases de développement, tests et démonstration non commerciale.
  * Pour une **mise en production commerciale réelle** du snack de M. PAYET, les conditions Vercel imposent le plan **Pro** (abonnement mensuel) **ou** une migration du projet dockerisé vers un hébergeur autorisant l'usage commercial sans abonnement mensuel fixe (ex. Google Cloud Run ou VPS).

### Stockage des photos (fiches repas)
* L'environnement Vercel étant **serverless** (système de fichiers éphémère), les photos prises lors de la création d'une fiche repas (`4A`) ne doivent pas être enregistrées sur le disque local du serveur.
* Prévoir un **stockage d'images externe** (ex. **Vercel Blob**, **Cloudinary** ou **Cloudflare R2**) et enregistrer uniquement l'URL (`photo_url`) dans PostgreSQL Neon.

### Dockerisation et environnement local
* Le dépôt inclut :
  * Un `Dockerfile` multi-stage léger (`node:22-alpine` avec mode `output: "standalone"` pour Next.js) — et, si un service PHP est maintenu, un `Dockerfile` PHP (`php:8.3-apache` ou `dunglas/frankenphp` avec `pdo_pgsql`).
  * Un `docker-compose.yml` permettant de démarrer en local l'application + une base PostgreSQL de développement identique à Neon.

---

## 5. Sécurité, RGPD et performance

* **RGPD (numéros de téléphone) :** recueil du consentement explicite lors de la commande (`Écran 2`), accès aux commandes restreint à M. PAYET authentifié, et durée de conservation limitée des numéros.
* **Authentification gérant :** mot de passe haché (`bcrypt` / `argon2` ou `password_hash` côté PHP), session sécurisée par cookie `HttpOnly` / `SameSite`, accès discret en pied de page (`1A`, `1B`, `1C`).
* **Performance mobile (pic 10h00–11h00) :** pages légères via Tailwind CSS, compression des photos avant envoi, et chargement rapide pour permettre une commande en moins d'une minute.
