# AGENTS.md

Ce projet (**Snack Traiteur — M. PAYET**) repose sur la stack **Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + PostgreSQL (Neon)**, hébergée sur **Vercel** et conteneurisable avec **Docker** (voir `docs/05-specs-techniques.md`).  
Avant toute modification, lire `app/package.json` et `app/.env.example` pour connaître les versions exactes des dépendances et la configuration active. Ne jamais supposer qu'un ORM (Prisma, Drizzle, etc.) ou qu'un backend PHP/Symfony est installé sans l'avoir vérifié dans les fichiers du dépôt.

## Règles Git et Versioning (Strictes)

- **Initialisation** : Si le projet n'est pas encore sous Git, initialiser immédiatement le dépôt avec `git init`.
- **Commandes autorisées** :
  - `git status`
  - `git add` : en commençant **toujours** par le fichier `.gitignore`
  - `git commit` : avec un message clair et explicatif des modifications apportées
  - `git push` : autorisé sous réserve de validation préalable par l'utilisateur
- **Interdictions formelles et sécurité** :
  - **Interdiction formelle de `git reset`** : ne JAMAIS exécuter de `git reset` (soft, mixed ou hard) sauf si expressément demandé par l'utilisateur.
  - **Interdiction formelle de supprimer des branches** : Il est strictement interdit de supprimer une branche, qu'elle soit locale ou distante (ne jamais exécuter `git branch -d`, `git branch -D`, `git push <remote> --delete`, etc.).
  - **Interdiction formelle de suppression complète du projet** : Il est strictement interdit d'effectuer une suppression complète du projet ou de son répertoire.
- **Commit systématique à chaque modification** : À chaque modification effectuée sur le code ou la configuration, créer un commit Git regroupant les modifications avec un message clair et explicatif des changements apportés.
- **Validation préalable avant tout Push** : Toujours demander à l'utilisateur : *"Puis-je push les modifications sur GitHub ?"* et attendre sa confirmation avant d'envoyer les commits sur le dépôt distant.

## Règles Fonctionnalités et Interface Web (UI)

- **Pas de fonctionnalités non demandées** : Ne JAMAIS ajouter ou implémenter de fonctionnalités qui n'ont pas été expressément demandées par l'utilisateur.
- **Conseil et validation préalable** : Toujours demander confirmation ou proposer/conseiller les fonctionnalités potentielles à l'utilisateur avant toute implémentation.
- **Désactivation visuelle (grisé)** : Si une fonctionnalité ou un élément d'interface n'est pas encore fonctionnel ou prêt, il doit obligatoirement être grisé (désactivé / inactif, par exemple via `disabled` et des styles Tailwind atténués) dans l'interface utilisateur.

## Règles Développement Web et Code Éthique

- **Séparation stricte Structure / Styles / Logique** :
  - Séparer clairement le balisage JSX des composants (`app/src/components/`, `app/src/app/`), les styles CSS (`app/src/app/globals.css` et classes utilitaires Tailwind CSS), et la logique métier / accès aux données (`app/src/lib/`, `app/src/types/`).
  - Ne pas insérer de styles CSS en ligne (`style={{ ... }}`) ni de scripts inline dans le HTML/JSX.
- **Simplicité et standards courants** : Utiliser les méthodes les plus simples, couramment adoptées par l'écosystème Next.js / PostgreSQL, logiques et faciles à comprendre et maintenir (principe KISS).
- **Code éthique et propre** : Respecter les bonnes pratiques éthiques de développement : lisibilité, clarté, accessibilité (`aria-label`, contrastes, balises sémantiques), protection RGPD des données clients, sans artifices ni complexité inutile.
- **Concision et intégrité du site** : Éviter au maximum d'écrire du code trop long ou verbeux (privilégier la concision, la modularité et l'essentiel), tout en préservant rigoureusement l'intégrité, la robustesse et le bon fonctionnement du site.
- **Commentaires et justification de conception** : Ajouter systématiquement des commentaires explicatifs dans le code pour clarifier sa logique et son fonctionnement, et justifier le processus de création et les choix de conception lors des échanges.

## Demander avant de générer (Ask before generating)

Si une demande reste ambiguë, demander confirmation plutôt que deviner :

- **Persistance & schéma Neon PostgreSQL** : nouvelles tables/colonnes ou changement du modèle sans stock chiffré (`plats`, `allergenes`, `plat_allergenes`, `commandes`, `commande_lignes`, `gerants`).
- **Interface & rendu** : Server Component (`app/src/app/**/page.tsx`) vs Client Component (`"use client"` dans `app/src/components/`), ou nouveau format d'écran (Mobile `1A`, Tablette `1B`, PC `1C`, Admin `3`/`4`/`4A`/`5`).
- **Authentification & accès** : modification du mécanisme de session gérant (cookie `HttpOnly` dans `app/src/lib/auth.ts`) ou ajout d'un nouveau rôle.
- **Stockage externe / intégrations** : upload d'images (Vercel Blob, Cloudinary, Cloudflare R2) ou intégration WhatsApp API officielle vs lien `wa.me`.

## Conventions Next.js, TypeScript & Neon PostgreSQL

- **App Router et typage strict** :
  - Garder `strict: true` dans `app/tsconfig.json` et centraliser les interfaces partagées dans `app/src/types/snack.ts`.
  - Conserver les pages Next.js fines : charger les données initiales côté serveur quand c'est pertinent et déléguer l'interactivité aux composants dédiés dans `app/src/components/`.
- **API Routes & validation** :
  - Placer les endpoints HTTP dans `app/src/app/api/**/route.ts` en validant systématiquement les entrées côté serveur et en réutilisant les helpers de `app/src/lib/api-helpers.ts`.
  - Protéger toutes les routes `/api/admin/**` par vérification de la session gérant avant toute lecture/écriture.
- **Base de données Neon PostgreSQL (`pg`)** :
  - Utiliser exclusivement le pool partagé `app/src/lib/db.ts` et des requêtes SQL paramétrées (`$1`, `$2`, ...) dans `app/src/lib/queries.ts` (jamais de concaténation de chaînes SQL).
  - Respecter la règle métier de M. PAYET : aucun calcul numérique de stock ou de quantité de barquettes, uniquement les statuts booléens `actif` et `disponible`.
  - Gérer proprement la connexion SSL Neon (`DATABASE_URL` en variable d'environnement).
- **Variables d'environnement et sécurité** :
  - `app/.env.example` est versionné et ne contient que des valeurs d'exemple.
  - Les vrais secrets (`DATABASE_URL` Neon, `SESSION_SECRET`, `ADMIN_PASSWORD`) restent uniquement dans `app/.env` ou `app/.env.local` (ignorés par Git) et dans les variables d'environnement Vercel.

## Workflow quotidien & vérifications

Toutes les commandes applicatives s'exécutent depuis `app/` :

- Développement local : `npm run dev`
- Vérification des types TypeScript : `npx tsc --noEmit`
- Lint Next.js : `npm run lint`
- Build de production : `npm run build`
- Lancement conteneurisé local (si Docker est actif) : `docker compose up --build`

Une fonctionnalité ou correction n'est considérée terminée qu'après passage sans erreur de `npx tsc --noEmit` et `npm run build`.

## Documentation & Commentaires dans le code

- Commenter le code de façon claire et pédagogique pour expliquer à quoi servent les blocs :
  - **TypeScript / API Routes / Lib (`src/lib/`, `src/app/api/`)** : expliciter le rôle des fonctions, des requêtes SQL, des validations et des blocs logiques avec JSDoc et commentaires ciblés.
  - **Composants React / TSX (`src/components/`, `src/app/`)** : commenter les grandes sections de l'interface (`{/* --- En-tête gérant --- */}`, `{/* --- Liste des plats --- */}`) pour faciliter la lecture.
  - **CSS (`app/src/app/globals.css`)** : structurer les sections de styles avec des en-têtes clairs et commenter les variables de thème ou règles d'accessibilité.
  - **SQL / Schéma** : documenter l'intention métier des tables, contraintes et index.
- Donner une vue d'ensemble du *pourquoi* et du *comment* pour faciliter la maintenance et la compréhension du projet.

## Découvrir, ne pas deviner (Discover, don't guess)

Avant d'intervenir sur une partie du code, inspecter l'existant dans le dépôt :

- Dépendances et scripts : `app/package.json`
- Configuration Neon / Docker / Next : `app/.env.example`, `app/next.config.ts`, `app/Dockerfile`, `app/docker-compose.yml`
- Couche données et sécurité : `app/src/lib/db.ts`, `app/src/lib/queries.ts`, `app/src/lib/auth.ts`, `app/src/types/snack.ts`
- Documentation fonctionnelle et maquettes : `docs/01-cadrage.md` à `docs/06-maquette.md`
