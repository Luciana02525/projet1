# Documentation complète du projet — Snack Ti' Payet (M. PAYET)

Ce document constitue le **référentiel technique, fonctionnel et opérationnel complet** de l'application web **Snack Ti' Payet** (dossier applicatif [`app/`](../app/) et documentation amont [`docs/`](./)).

---

## Table des matières

1. [Contexte métier et règles fondamentales](#1-contexte-métier-et-règles-fondamentales)
2. [Identité visuelle & Charte graphique](#2-identité-visuelle--charte-graphique)
3. [Arborescence complète du dépôt](#3-arborescence-complète-du-dépôt)
4. [Architecture applicative & Cartographie des écrans](#4-architecture-applicative--cartographie-des-écrans)
5. [Référence complète des routes API](#5-référence-complète-des-routes-api)
6. [Base de données PostgreSQL (Neon)](#6-base-de-données-postgresql-neon)
7. [Sécurité, Authentification & Conformité RGPD](#7-sécurité-authentification--conformité-rgpd)
8. [Installation, Déploiement (Vercel / Neon / Docker) & Maintenance](#8-installation-déploiement-vercel--neon--docker--maintenance)
9. [Guide utilisateur rapide — M. PAYET](#9-guide-utilisateur-rapide--m-payet)

---

## 1. Contexte métier et règles fondamentales

* **Activité** : Snack traiteur traditionnel de **La Réunion** (fait maison, ~200 repas/midi, 3 à 4 caris par jour dont un repas spécial poisson).
* **Rythme quotidien du service** :
  * **06h00** : préparation des repas par le gérant ;
  * **10h00 – 11h00** : créneau recommandé pour les commandes du midi (désengorgement du téléphone, lien envoyé par SMS/Instagram/QR code) ;
  * **14h00** : fermeture du snack ;
  * **~18h00** : vente du surplus éventuel sur place.
* **Règle métier n°1 — Aucun stock numérique** :
  * M. PAYET ne compte pas numériquement ses quantités de barquettes restantes.
  * L'application bannit toute jauge de stock chiffrée et repose uniquement sur **deux statuts booléens par plat** :
    * `actif` (`TRUE` / `FALSE`) : affiche ou masque le plat sur la carte publique du jour ;
    * `disponible` (`TRUE` / `FALSE`) : autorise la commande (`Commander`) ou grise la fiche (`INDISPONIBLE`) en 1 clic lorsqu'il n'y a presque plus de barquettes.
* **Règle métier n°2 — Paiement sur place & budget maîtrisé** :
  * Aucune transaction bancaire en ligne : le client réserve sa barquette et règle au comptoir lors du retrait.
  * Partage WhatsApp sans frais récurrents d'API payante via lien pré-rempli `wa.me`.

---

## 2. Identité visuelle & Charte graphique

* **Thème retenu** : *Case Créole & Épices* (défini dans [`app/src/app/globals.css`](../app/src/app/globals.css)).
* **Palette CSS** :
  * Fond de page crème : `#FCF8F0` (`--surface-page`)
  * Surface des cartes : `#FFFFFF` (`--surface-card`) avec bordures chaudes `#E8DEC8` (`--border-warm`)
  * Bandeau Case Créole : `#134E4A` (`--brand-green`) et variante sombre `#0F3F3C`
  * Action principale Terracotta / Piment : `#C2410C` (`--brand-terracotta`, survol `#9A3412`)
  * Badges / Accents Curcuma : teintes `amber-50` / `amber-200` / `amber-300`
  * Texte principal : `#1F2937` (`--ink-primary`)
* **Typographie** : `Plus Jakarta Sans` chargée via `next/font/google` (`--font-plus-jakarta`) dans [`app/src/app/layout.tsx`](../app/src/app/layout.tsx).
* **Logo officiel** : [`app/public/images/logo-snack-payet.svg`](../app/public/images/logo-snack-payet.svg)
  * Blason vectoriel `900×900` (marmite en fonte sur bûches croisées et flammes, couvercle incliné, vapeur, triple anneau `#143F3B` / `#B83B1D` / `#D97706`, mention courbée `CUISINE RÉUNIONNAISE` et ruban terre cuite `SNACK TI' PAYET`).
  * Intégré à **`96 px`** sur mobile et **`124 px`** sur PC dans le bandeau principal sans titre redondant à droite du logo, et à **`64 px`** (`h-16 w-16`) sur les écrans secondaires et d'administration.
* **Accessibilité** : focus clavier renforcé (`:focus-visible` en `--brand-terracotta` 2px), contrastes élevés, boutons désactivés visuellement grisés (`disabled` + `cursor-not-allowed`).

---

## 3. Arborescence complète du dépôt

```text
Projet1/
├── AGENTS.md                              # Règles strictes Git, UI, qualité, Next.js & Neon
├── README.md                              # Page d'accueil du dépôt
├── Dockerfile                             # Image Docker multi-stage Node 22 Alpine (Next.js standalone)
├── compose.yaml                           # Stack Docker locale (PostgreSQL 16 + app web)
├── docs/                                  # Documentation amont et technique
│   ├── 01-cadrage.md                      # Cadrage initial et analyse SWOT
│   ├── 01-cadrage_questionnaire.md        # Questionnaire de cadrage initial
│   ├── 02-compte-rendu.md                 # Compte rendu de réunion client (M. PAYET)
│   ├── 03-utilisateur.md                  # Personas, cartes d'empathie, parcours & benchmark
│   ├── 04-specifications.md               # Cas d'utilisation et User Stories
│   ├── 05-specs-techniques.md             # Stack technique et modèle logique initial
│   ├── 06-maquette.md                     # Lien Figma, schéma de navigation & inventaire écrans
│   ├── 07-documentation-projet.md         # Présent document de référence complet
│   └── wireframes/
│       └── snack-traiteur-wireframes.svg  # Planches vectorielles des écrans 1A..5
└── app/                                   # Application Next.js 15 (Root Directory Vercel)
    ├── .env.example                       # Modèle des variables d'environnement
    ├── neon.ts                            # Politique de branches Neon (@neon/config)
    ├── next.config.ts                     # output: "standalone", images: { unoptimized: true }
    ├── package.json                       # Dépendances et scripts npm
    ├── tsconfig.json                      # Configuration TypeScript (strict: true)
    ├── README.md                          # Guide synthétique du dossier app/
    ├── public/images/
    │   ├── logo-snack-payet.svg           # Logo officiel vectoriel utilisé partout
    │   └── logo-snack-payet.jpg           # Ancien fichier image conservé dans public/
    └── src/
        ├── types/
        │   └── snack.ts                   # Interfaces partagées (Plat, Allergene, Commande, PanierItem)
        ├── lib/
        │   ├── db.ts                      # Pool PostgreSQL singleton (SSL Neon) + initSchemaAndSeed()
        │   ├── auth.ts                    # Hachage scrypt + cookie HttpOnly signé HMAC-SHA256
        │   ├── queries.ts                 # Requêtes SQL paramétrées et transactions atomiques
        │   ├── api-helpers.ts             # Garde requireAdminApi(), validation payload plats, parsePositiveInt()
        │   ├── cart-storage.ts            # Persistance panier localStorage + compression photo 640px
        │   └── format.ts                  # formatEuro(), formatHeure() (Indian/Reunion), buildWhatsAppUrl()
        ├── components/
        │   ├── ClientMenu.tsx             # Vues 1A/1B/1C : carte du jour, panier sticky & panneau latéral PC
        │   ├── PlatCard.tsx               # Carte repas réutilisée côté client et côté gérant
        │   ├── OrderForm.tsx              # Panier, saisie coordonnées + RGPD, confirmation & lien WhatsApp
        │   ├── AdminHeader.tsx            # Bandeau gérant + onglets Mes Plats / Commandes(n) + Déconnexion
        │   ├── AdminPlatsManager.tsx      # Vue 4 : bascules 1-clic actif / disponible & lien Modifier
        │   ├── PlatForm.tsx               # Vue 4A : création/édition fiche repas + ajout allergène à la volée
        │   └── AdminCommandesManager.tsx  # Vue 5 : notifications, polling 10s, validation commande
        └── app/
            ├── globals.css                # Tailwind v4 + variables de thème créole
            ├── layout.tsx                 # Layout racine, favicon SVG et métadonnées SEO
            ├── page.tsx                   # `/` (Server Component) — Menu public
            ├── commander/page.tsx         # `/commander` — Finalisation panier mobile/tablette (Vue 2)
            ├── admin/
            │   ├── login/page.tsx         # `/admin/login` — Connexion gérant (Vue 3)
            │   ├── page.tsx               # `/admin` — Gestion des plats (Vue 4)
            │   ├── commandes/page.tsx     # `/admin/commandes` — Suivi des commandes (Vue 5)
            │   └── plats/
            │       ├── nouveau/page.tsx   # `/admin/plats/nouveau` — Création fiche repas (Vue 4A)
            │       └── [id]/page.tsx      # `/admin/plats/[id]` — Modification fiche repas (Vue 4A)
            └── api/
                ├── plats/route.ts                     # GET plats actifs
                ├── commandes/route.ts                 # POST nouvelle commande client
                ├── auth/login/route.ts                # POST connexion gérant
                ├── auth/logout/route.ts               # POST déconnexion gérant
                └── admin/
                    ├── plats/route.ts                 # GET tous les plats / POST nouveau plat
                    ├── plats/[id]/route.ts            # PATCH flags (1-clic) ou fiche complète
                    ├── allergenes/route.ts            # POST nouvel allergène
                    ├── commandes/route.ts             # GET liste des commandes
                    └── commandes/[id]/route.ts        # PATCH statut commande
```

---

## 4. Architecture applicative & Cartographie des écrans

### Architecture générale

```mermaid
flowchart LR
    Client["Client (Mobile / Tablette / PC)"]
    Gerant["Gérant M. PAYET (Téléphone / PC)"]

    subgraph Next["Next.js 15 App Router (Vercel / Node.js)"]
        Pages["Pages Server & Client<br/>/ • /commander • /admin/*"]
        API["API Routes<br/>/api/plats • /api/commandes<br/>/api/auth/* • /api/admin/*"]
        Lib["Couche Métier & Sécurité<br/>auth.ts • api-helpers.ts • queries.ts • db.ts"]
    end

    Neon[("Neon PostgreSQL<br/>(SSL / Pool pg)")]
    WA["WhatsApp Web / Mobile<br/>(Lien wa.me pré-rempli)"]

    Client --> Pages
    Gerant --> Pages
    Pages --> API
    Pages --> Lib
    API --> Lib
    Lib --> Neon
    Client -. "Partage récapitulatif" .-> WA
```

### Correspondance Maquettes ↔ Routes ↔ Composants

| Vue maquette | Route Next.js | Rendu | Composant principal | Rôle & particularités |
| :---: | :--- | :--- | :--- | :--- |
| **1A / 1B / 1C** | `/` | Server → Client | `ClientMenu` + `PlatCard` + `OrderForm` | Charge les plats `actif = TRUE` côté serveur (`force-dynamic`). Grille 1 col (Mobile) / 2 cols (Tablette & PC). Barre panier fixe en bas (`< lg`), panneau panier latéral sticky sur PC (`lg:`). Lien discret `Snack Ti' Payet • Accès gérant` en pied de page. |
| **2** | `/commander` | Client | `OrderForm` | Relit le panier `localStorage` (`snack_payet_cart_v1`), demande nom, téléphone, consentement RGPD, envoie vers `/api/commandes`, affiche le numéro `#id` et le bouton WhatsApp. |
| **3** | `/admin/login` | Client | Page dédiée | Formulaire `identifiant` + `motDePasse` vers `POST /api/auth/login`. |
| **4** | `/admin` | Server → Client | `AdminPlatsManager` + `AdminHeader` | Protégée par `getAdminSession()`. Permet de basculer `actif` (`Actif / Pas actif`) et `disponible` (`Passer en INDISPONIBLE` / `Remettre DISPONIBLE`) sans rechargement, ou d'ouvrir l'édition/création. |
| **4A** | `/admin/plats/nouveau` & `/admin/plats/[id]` | Server → Client | `PlatForm` | Création ou édition d'un plat : prise/import photo redimensionnée à `640 px` côté client, prix en euros converti en `prix_cents`, description optionnelle, sélection multi-allergènes et création d'allergène à la volée, bouton `Annuler`. |
| **5** | `/admin/commandes` | Server → Client | `AdminCommandesManager` + `AdminHeader` | Liste les commandes (`en_attente` en priorité), affiche un bandeau d'alerte s'il y a des commandes en attente, se rafraîchit automatiquement toutes les **10 secondes** (`setInterval`) et valide en 1 clic (`Valider la commande`). |

---

## 5. Référence complète des routes API

Toutes les routes retournent du JSON. Les routes `/api/admin/**` sont protégées par `requireAdminApi()` qui vérifie le cookie de session et renvoie `401 Authentification requise.` en l'absence de session valide.

### Routes publiques & Authentification

| Méthode | Endpoint | Auth | Corps / Paramètres attendus | Réponses & Validations |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/plats` | Non | — | `200 { plats: Plat[] }` (uniquement `actif = TRUE`, triés par `disponible DESC, id ASC`) ; `500` si erreur DB. |
| `POST` | `/api/commandes` | Non | `{ nom_client, telephone_client, consentement_rgpd: true, items: [{ platId, quantite }] }` | Valide : nom non vide (`<= 120` car.), téléphone `8..15` chiffres, `consentement_rgpd === true`, `quantite` entier `1..50`. Transaction SQL qui vérifie que chaque plat est actif & disponible et fige `nom_plat` / `prix_unitaire_cents`. Retourne `201 { commande }`, `400` (champ invalide), `409` (plat devenu indisponible ou inexistant), `500`. |
| `POST` | `/api/auth/login` | Non | `{ identifiant, motDePasse }` | Vérifie le hash `scrypt` (`timingSafeEqual`). Dépose le cookie `snack_payet_session` (`HttpOnly`, `SameSite: lax`, 12h). Retourne `200 { ok: true, identifiant }`, `400`, `401`. |
| `POST` | `/api/auth/logout` | Non | — | Supprime le cookie `snack_payet_session`. Retourne `200 { ok: true }`. |

### Routes d'administration (`/api/admin/**`)

| Méthode | Endpoint | Auth | Corps / Paramètres attendus | Réponses & Validations |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/plats` | Oui | — | `200 { plats: Plat[] }` (tous les plats, actifs et inactifs). |
| `POST` | `/api/admin/plats` | Oui | `{ nom, prix_euros, description?, photo_url?, allergene_ids[] }` | `validatePlatPayload()` : nom `1..140` car., `prix_euros` dans `]0, 500]` (converti en `prix_cents`), `photo_url <= 500_000` car. Retourne `201 { plat }`, `400`, `500`. |
| `PATCH` | `/api/admin/plats/[id]` | Oui | Mode 1-clic : `{ actif?: boolean, disponible?: boolean }` (sans `nom`)<br/>Mode fiche complète : même payload que `POST` | Mode 1-clic : met à jour uniquement les booléens via `patchPlatFlags()`.<br/>Mode fiche complète : valide avec `validatePlatPayload()` et remplace les liaisons `plat_allergenes` en transaction.<br/>Retourne `200 { plat }`, `400`, `404`, `500`. |
| `POST` | `/api/admin/allergenes` | Oui | `{ nom }` (`1..80` car.) | `INSERT ... ON CONFLICT (nom) DO UPDATE` pour éviter les doublons. Retourne `201 { allergene }`, `400`, `500`. |
| `GET` | `/api/admin/commandes` | Oui | — | `200 { commandes: Commande[] }` (triées par `statut = 'en_attente'` d'abord puis les plus récentes). |
| `GET` | `/api/admin/commandes/notifications` | Oui | — | `200 { pending: PendingCommandeSummary[] }` (polling léger toutes les 5 s pour les alertes sonores, toasts et notifications navigateur gérant). |
| `PATCH` | `/api/admin/commandes/[id]` | Oui | `{ statut: "en_attente" \| "validee" }` | Met à jour le statut de la commande. Retourne `200 { ok: true, statut }`, `400`, `404`, `500`. |
| `DELETE` | `/api/admin/commandes/[id]` | Oui | — | Supprime une commande **déjà validée** (`statut = 'validee'`). Retourne `200 { ok: true }`, `400`, `404` (introuvable), `409` (encore `en_attente`), `500`. |

---

## 6. Base de données PostgreSQL (Neon)

Le schéma est initialisé de façon **idempotente** au premier appel serveur via `ensureDbReady()` dans [`app/src/lib/db.ts`](../app/src/lib/db.ts). Un singleton `global.__snackPool` réutilise les connexions en développement et en environnement serverless.

### Schéma relationnel

```mermaid
erDiagram
    PLATS {
        serial id PK
        varchar nom
        integer prix_cents
        text description
        text photo_url
        boolean actif
        boolean disponible
        timestamptz created_at
    }
    ALLERGENES {
        serial id PK
        varchar nom UK
    }
    PLAT_ALLERGENES {
        integer plat_id PK,FK
        integer allergene_id PK,FK
    }
    COMMANDES {
        serial id PK
        varchar nom_client
        varchar telephone_client
        boolean consentement_rgpd
        varchar statut
        integer total_cents
        timestamptz created_at
    }
    COMMANDE_LIGNES {
        serial id PK
        integer commande_id FK
        integer plat_id FK
        varchar nom_plat
        integer quantite
        integer prix_unitaire_cents
    }
    GERANTS {
        serial id PK
        varchar identifiant UK
        text mot_de_passe_hash
    }

    PLATS ||--o{ PLAT_ALLERGENES : "possede"
    ALLERGENES ||--o{ PLAT_ALLERGENES : "associe"
    COMMANDES ||--|{ COMMANDE_LIGNES : "contient"
    PLATS |o--o{ COMMANDE_LIGNES : "reference (SET NULL)"
```

### Détails d'implémentation SQL & Neon

* **Connexion SSL Neon (`createPool()`)** : active automatiquement `ssl: { rejectUnauthorized: false }` lorsque `DATABASE_URL` contient `neon.tech` ou `sslmode=require`, tout en retirant `sslmode` / `channel_binding` de l'URL brute pour éviter les conflits avec le driver `pg`.
* **Intégrité des historiques de commande** : `commande_lignes` copie `nom_plat` et `prix_unitaire_cents` lors du `POST /api/commandes` et utilise `ON DELETE SET NULL` sur `plat_id` ; modifier un prix ou un libellé ultérieurement ne fausse donc jamais les commandes passées.
* **Jeu de données initial (Seed)** créé uniquement si les tables sont vides :
  * **7 allergènes** : `Poisson`, `Gluten`, `Soja`, `Arachide`, `Lait`, `Crustacés`, `Sésame`.
  * **1 compte gérant** : issu de `ADMIN_USERNAME` / `ADMIN_PASSWORD` (défaut `payet` / `snackpayet`).
  * **4 plats d'exemple** : *Rougaille saucisse* (`8,00 €`), *Riz frit poulet caramélisé* (`8,50 €`), *Poisson capitaine frit* (`9,00 €`, allergène `Poisson`), et *Cari porc* (`8,50 €`, initialisé `disponible = false`).
* **Photos des repas sans disque persistant** : l'upload depuis téléphone est redimensionné/compressé dans le navigateur (`resizeImageFileToDataUrl(file, 640)` dans `cart-storage.ts`) en Data URL (`<= 500 000` caractères) stockée directement dans `plats.photo_url`. Cela rend l'app immédiatement autonome sur Vercel sans bucket externe ; pour un grand catalogue ou des photos HD, `photo_url` (`TEXT`) accepte nativement toute URL externe (Vercel Blob, Cloudinary, Cloudflare R2).
* **Politique de branches Neon** (`app/neon.ts`) : la branche par défaut reste permanente, tandis que les éventuelles branches de travail non par défaut ont une durée de vie automatique (`ttl: "7d"`).

---

## 7. Sécurité, Authentification & Conformité RGPD

* **Mots de passe (`app/src/lib/auth.ts`)** : hachage `crypto.scryptSync` avec sel aléatoire de 16 octets (`selHex:hashHex`) et vérification en temps constant via `crypto.timingSafeEqual`.
* **Sessions gérant** : jeton signé `HMAC-SHA256` avec `SESSION_SECRET`, stocké dans le cookie `snack_payet_session` (`httpOnly: true`, `sameSite: "lax"`, `secure: true` en production, durée **12 heures**).
* **Protection des pages et API gérant** :
  * Côté Server Components (`/admin`, `/admin/commandes`, `/admin/plats/**`), `getAdminSession()` redirige immédiatement vers `/admin/login` en l'absence de session valide.
  * Côté API (`/api/admin/**`), `requireAdminApi()` bloque tout appel non authentifié avec `HTTP 401`.
* **Injection SQL** : 100 % des requêtes dans `app/src/lib/queries.ts` utilisent des paramètres positionnels (`$1`, `$2`, ...).
* **Protection RGPD** :
  * La commande client est refusée côté client et côté serveur (`400`) si la case de consentement RGPD n'est pas cochée.
  * Seul le gérant authentifié accède aux noms et numéros de téléphone sur `/admin/commandes` (`tel:` cliquable pour rappel rapide).

---

## 8. Installation, Déploiement (Vercel / Neon / Docker) & Maintenance

### Variables d'environnement (`app/.env.example`)

| Variable | Obligatoire | Description & Valeur d'exemple |
| :--- | :---: | :--- |
| `DATABASE_URL` | Oui | URL PostgreSQL (recommandé sur Vercel : chaîne *Pooled connection* Neon avec `?sslmode=require`). En fallback local par défaut : `postgresql://snack:snack_dev_password@localhost:5432/snack_traiteur`. |
| `SESSION_SECRET` | Oui (prod) | Phrase secrète longue et aléatoire signant les cookies admin. |
| `ADMIN_USERNAME` | Non | Identifiant gérant créé au 1er démarrage si `gerants` est vide (défaut : `payet`). |
| `ADMIN_PASSWORD` | Non | Mot de passe gérant créé au 1er démarrage (défaut : `snackpayet` — **à changer en production**). |
| `NEXT_PUBLIC_WHATSAPP_PHONE` | Non | Numéro WhatsApp du snack au format international sans `+` (ex. `262692000000`). Si vide, `buildWhatsAppUrl()` ouvre le partage WhatsApp générique pré-rempli. |

> **Sécurité des secrets** : `.env`, `.env.local` et `.vercel` ne doivent jamais être versionnés (ignorés via `.gitignore`).

### Développement local avec Node.js

```bash
cd app
npm install
cp .env.example .env
# Renseigner DATABASE_URL, SESSION_SECRET et ADMIN_PASSWORD dans app/.env
npm run dev
```

Commandes de contrôle qualité à exécuter depuis `app/` :
* `npx tsc --noEmit` — vérification stricte des types TypeScript
* `npm run lint` — analyse ESLint / Next.js
* `npm run build` — compilation de production (`12/12` routes générées en mode `standalone`)

### Déploiement sur Vercel

1. Importer le dépôt GitHub sur **Vercel** avec **`Root Directory` = `app`**.
2. Configurer les variables d'environnement dans **Settings → Environment Variables** (`DATABASE_URL`, `SESSION_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, et `NEXT_PUBLIC_WHATSAPP_PHONE` si souhaité).
3. Vérifier l'aspect commercial : le plan **Vercel Hobby** convient pour les tests/démonstrations non commerciales ; pour une exploitation commerciale réelle continue, prévoir soit **Vercel Pro**, soit le déploiement du conteneur Docker sur un hébergeur compatible.

### Conteneurisation Docker

Le dépôt contient [`Dockerfile`](../Dockerfile) (`node:22-alpine`, build `next build` en mode `output: "standalone"`) et [`compose.yaml`](../compose.yaml) (PostgreSQL 16 + service `web` sur le port `3000`).
*Note technique* : le [`Dockerfile`](../Dockerfile) copie directement `package.json` à la racine du contexte de build ; pour construire depuis la racine du dépôt ou adapter selon l'emplacement des fichiers, s'assurer que le contexte de build Docker pointe vers le dossier contenant `package.json` (`app/`) ou ajuster les chemins `COPY`.

---

## 9. Guide utilisateur rapide — M. PAYET

1. **Se connecter depuis le téléphone** : ouvrir le site client, descendre tout en bas et toucher le lien discret `Snack Ti' Payet • Accès gérant` (`/admin/login`), puis saisir identifiant et mot de passe.
2. **Préparer la carte du jour (`Mes Plats` — `/admin`)** :
   * Toucher `+ Nouveau plat du jour` pour ajouter un cari avec photo prise au téléphone, prix en euros, description facultative et allergènes (avec possibilité d'ajouter un nouvel allergène sur place).
   * Masquer temporairement un plat qui n'est pas au menu du jour via **`Actif / Pas actif`**.
3. **Signaler une rupture de barquettes en 1 clic** :
   * Toucher **`Passer en INDISPONIBLE`** : la fiche reste visible mais grisée avec un bouton bloqué `INDISPONIBLE`, évitant les commandes sur un plat épuisé.
   * Toucher **`Remettre DISPONIBLE`** si une nouvelle tournée est prête.
4. **Suivre et valider les commandes (`Commandes` — `/admin/commandes`)** :
   * L'écran se met à jour automatiquement toutes les **10 secondes** (ou via `Actualiser`).
   * Appeler le client en 1 touche via le lien téléphone si besoin, puis toucher **`Valider la commande`** une fois la barquette prise en charge / préparée.
