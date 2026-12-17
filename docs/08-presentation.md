# Présentation du projet — Snack Ti' Payet (M. PAYET)

> Support de présentation hybride (**métier & démonstration client** + **architecture technique & validation**) — associé au diaporama interactif [08-presentation.html](./08-presentation.html).

---

## Slide 1 — Couverture : Snack Ti' Payet

* **Nom du projet** : **Snack Ti' Payet** (Snack Traiteur — M. PAYET)
* **Localisation & activité** : Restauration traditionnelle de **La Réunion** (cuisine créole faite maison)
* **Promesse** : Digitaliser la prise de commande du midi sans alourdir le quotidien du gérant, dans une enveloppe **≤ 400 €**
* **Livrables couverts** :
  * Cadrage, réunion client, personas & spécifications (`docs/01` à `04`)
  * Maquettes Figma & wireframes vectoriels (`docs/06`)
  * Application Next.js 15 + Neon PostgreSQL (`app/`)
  * Recette complète **25/25 cas validés** (`docs/07-cahier-de-recette.md`)

---

## Slide 2 — Contexte métier & Problématique de M. PAYET

### Le quotidien actuel du snack
* **06h00** : début de la préparation des repas (**3 à 4 caris par jour**, dont un **spécial poisson**)
* **10h00 – 11h00** : **goulot d'étranglement** — pic d'appels téléphoniques en parallèle des clients au comptoir
* **Service du midi** : environ **200 repas** servis avant la fermeture à **14h00**
* **~18h00** : vente du surplus sur place

### Points de blocage identifiés (`01-cadrage.md` & `02-compte-rendu.md`)
* Prise de commandes manuelle sur papier (« note de commande papier »)
* Saturation des appels le midi et risque de vendre un plat déjà épuisé
* Manque de temps critique du gérant : l'outil doit être **pilotable sur téléphone en quelques secondes**
* **Règle métier absolue** : M. PAYET **ne calcule ni les stocks ni les quantités** de barquettes
* **Budget plafonné** : **400 €** maximum (hébergement + main-d'œuvre)

---

## Slide 3 — Utilisateurs cibles, Personas & Canaux d'accès

### 3 profils représentatifs (`03-utilisateur.md`)
| Persona | Contexte | Besoin clé | Appareil préféré |
| :--- | :--- | :--- | :--- |
| **Robert** (19 ans, étudiant) | 10h45 à l'école | Commander un *rougaille saucisse* et retirer **dans la minute** | Mobile |
| **TECHER** (39 ans, salarié) | 11h20 au travail | Voir immédiatement si le plat voulu est épuisé et se rabattre sur un autre (*riz frit poulet caramélisé*) | Mobile |
| **Jacarandas** (24 ans, professeur) | 12h00 à l'école | Trouver rapidement le **spécial poisson** (*riz brède, poisson capitaine frit*) | Tablette |

### Stratégie d'adoption sans friction
1. **QR code** affiché sur place et partagé sur **Instagram**
2. **Renvoi du lien** par message aux clients qui appellent encore par téléphone

---

## Slide 4 — Solution retenue & Priorisation MVP

### Arbitrages MoSCoW (`04-specifications.md`)
* **Must (MVP livré)** :
  * Menu responsive (Mobile / Tablette / PC) avec photo, prix, description optionnelle et **allergènes**
  * Commande client en moins d'1 minute avec **consentement RGPD** sur le numéro de téléphone
  * Connexion gérant sécurisée, formulaire fiche repas rapide et **bouton 1-clic `INDISPONIBLE`**
  * Notifications temps réel et validation des commandes sur téléphone
* **Should (intégré sans coût récurrent)** :
  * Rappel clair des horaires de service
  * Partage du récapitulatif panier sur **WhatsApp** via lien gratuit `wa.me` pré-rempli
* **Won't (volontairement écarté)** :
  * Calcul automatique des stocks/quantités de barquettes
  * Paiement en ligne (règlement simple au comptoir lors du retrait)

---

## Slide 5 — Parcours Client & Écrans (`1A`, `1B`, `1C`, `2`)

* **Maquettes Figma** : [Snack Traiteur — Wireframes](https://www.figma.com/design/PYfMjJ8UFU6Wuhx0Jng0Sh/Snack-Traiteur---Wireframes?node-id=3-1692&t=9p3ydBtmgGPVvDNG-1) et [planche SVG](./wireframes/snack-traiteur-wireframes.svg)
* **Adaptation multi-écrans (`ClientMenu.tsx`)** :
  * **1A Mobile (`390×844`)** : liste verticale + barre panier fixe en bas d'écran
  * **1B Tablette (`834×1194`)** : grille 2 colonnes facilitant le repérage des plats disponibles et spécial poisson
  * **1C PC (`1440×900`)** : grille 2 colonnes à gauche + panneau panier latéral *sticky* à droite
* **Tunnel de commande (`2` — `/commander` & `OrderForm.tsx`)** :
  * Récapitulatif modifiable, nom, téléphone, case RGPD obligatoire
  * Écran de confirmation avec numéro de commande `#id` et bouton **Envoyer sur WhatsApp**
  * Lien discret `Snack Ti' Payet • Accès gérant` en pied de page pour préserver une interface client épurée

---

## Slide 6 — Espace Gérant M. PAYET (`3`, `4`, `4A`, `5`)

Pensé pour une utilisation rapide **à une main sur téléphone** :

1. **Connexion gérant (`/admin/login` — Vue 3)** : formulaire simple protégé par session cookie `HttpOnly`.
2. **Gestion des plats (`/admin` — Vue 4)** :
   * Bouton **`Actif / Pas actif`** pour afficher ou masquer un plat de la carte du jour
   * Bouton 1-clic **`Passer en INDISPONIBLE`** / **`Remettre DISPONIBLE`** dès qu'il n'y a presque plus de barquettes
   * Accès direct à **`Modifier`** et **`+ Nouveau plat du jour`**
3. **Fiche repas (`/admin/plats/nouveau` & `[id]` — Vue 4A)** :
   * Photo prise sur téléphone **compressée côté navigateur à `640 px`** (`resizeImageFileToDataUrl`)
   * Prix en euros, description facultative, sélection d'allergènes + **ajout d'un nouvel allergène à la volée**, bouton **`Annuler`**
4. **Suivi des commandes (`/admin/commandes` — Vue 5)** :
   * Commandes `en_attente` affichées en tête, rappel téléphonique `tel:` en 1 touche
   * Passage en **`Valider la commande`** (`validee`) puis possibilité de **supprimer les commandes déjà validées** (avec confirmation)

---

## Slide 7 — Système de notification temps réel

Pour qu'aucune commande passée entre `10h00` et `11h00` ne soit manquée sur téléphone :

* **Surveillance globale (`AdminOrdersProvider.tsx`)** sur toutes les pages `/admin/**`
* **Polling léger toutes les 5 secondes** vers `GET /api/admin/commandes/notifications`
* **Triple canal d'alerte configurable (`AdminHeader.tsx`)** :
  1. **Visuel** : toast cliquable dès qu'une nouvelle commande arrive, compteur dynamique `Commandes (N)` et mise à jour du titre d'onglet
  2. **Sonore** : carillon Web Audio synthétisé sans fichier externe (activable / coupable en 1 clic)
  3. **Système** : notification native du navigateur (sur autorisation de l'utilisateur)

---

## Slide 8 — Identité visuelle « Case Créole & Épices »

Une interface chaleureuse inspirée de l'île de **La Réunion**, lisible et contrastée (`globals.css`) :

* **Palette de couleurs** :
  * Fond crème papier `#FCF8F0` (`--surface-page`) & cartes blanches `#FFFFFF` bordées `#E8DEC8`
  * Vert Case Créole `#134E4A` (`--brand-green`) sur les bandeaux
  * Terracotta / Piment `#C2410C` (`--brand-terracotta`) pour les actions principales
  * Accents Curcuma (`amber-50` / `#D97706`) pour les informations horaires et badges
* **Typographie** : `Plus Jakarta Sans` (`next/font/google`)
* **Logo officiel (`logo-snack-payet.svg`)** : blason vectoriel `900×900` (marmite en fonte sur feu de bois, triple anneau créole, ruban `SNACK TI' PAYET`) affiché à `96 px` sur mobile et `124 px` sur PC
* **Accessibilité** : focus clavier `:focus-visible`, attributs `aria-label`, éléments indisponibles visuellement grisés (`disabled`)

---

## Slide 9 — Architecture technique & Maîtrise du budget

### Stack applicative (`app/package.json` & `05-specs-techniques.md`)
* **Front & Back intégrés** : **Next.js 15.3** (App Router) + **React 19** + **TypeScript (`strict: true`)** + **Tailwind CSS v4**
* **Base de données** : **PostgreSQL** managé sur **Neon** via le pool natif `pg` (SSL activé automatiquement)
* **Hébergement & CI/CD** : **Vercel** (`Root Directory = app`) avec déploiement continu sur GitHub
* **Portabilité** : **Docker** (`Dockerfile` multi-stage `node:22-alpine` en mode `output: "standalone"` + `compose.yaml`)

### Pourquoi ce choix tient l'enveloppe ≤ 400 € ?
* **Zéro licence tierce payante** : pas de passerelle SMS, pas d'API WhatsApp payante (`wa.me`), pas de bucket externe obligatoire au démarrage (photos compressées stockées en Data URL ou URL externe dans `photo_url`)
* **Offre serverless Neon** adaptée sans abonnement fixe pour démarrer, et conteneur Docker prêt en cas de migration vers un hébergement commercial (VPS / Cloud Run)

---

## Slide 10 — Base de données PostgreSQL & API REST

### Schéma relationnel à 6 tables (`db.ts`, initialisé de façon idempotente)
1. `plats` (`id`, `nom`, `prix_cents`, `description`, `photo_url`, `actif`, `disponible`, `created_at`)
2. `allergenes` (`id`, `nom`) + table de liaison N–N `plat_allergenes`
3. `commandes` (`id`, `nom_client`, `telephone_client`, `consentement_rgpd`, `statut`, `total_cents`, `created_at`)
4. `commande_lignes` (`id`, `commande_id`, `plat_id`, `nom_plat`, `quantite`, `prix_unitaire_cents`) — **copie du prix et du libellé au moment de l'achat** (`ON DELETE SET NULL`)
5. `gerants` (`id`, `identifiant`, `mot_de_passe_hash`)

### Endpoints REST (`app/src/app/api/`)
* **Publics** : `GET /api/plats`, `POST /api/commandes` (transaction SQL atomique vérifiant `actif` et `disponible`)
* **Auth** : `POST /api/auth/login`, `POST /api/auth/logout`
* **Admin protégés (`requireAdminApi`)** : `GET/POST /api/admin/plats`, `PATCH /api/admin/plats/[id]`, `POST /api/admin/allergenes`, `GET /api/admin/commandes`, `GET /api/admin/commandes/notifications`, `PATCH/DELETE /api/admin/commandes/[id]`

---

## Slide 11 — Sécurité, RGPD & Qualité logicielle

* **Authentification gérant (`auth.ts`)** :
  * Mots de passe hachés via `crypto.scryptSync` (sel aléatoire de 16 octets) et vérifiés en temps constant (`crypto.timingSafeEqual`)
  * Cookie `snack_payet_session` (`HttpOnly`, `SameSite: lax`, `Secure` en production, validité **12 h**) signé `HMAC-SHA256`
* **Protection des accès** :
  * Server Components (`/admin/**`) protégés par `getAdminSession()` avec redirection vers `/admin/login`
  * Routes `/api/admin/**` bloquées en `HTTP 401` sans session valide
* **Intégrité SQL & RGPD** :
  * 100 % de requêtes SQL paramétrées (`$1`, `$2`…) dans `queries.ts`
  * Validation serveur stricte : consentement RGPD obligatoire (`400` sinon), suppression impossible d'une commande `en_attente` (`409 Conflict`)
* **Contrôles techniques validés** :
  * `npx tsc --noEmit` : **0 erreur**
  * `npm run lint` : **0 avertissement / 0 erreur**
  * `npm run build` : **12/12 routes compilées** en production `standalone`

---

## Slide 12 — Recette (`25/25 Validé / OK`) & Perspectives

### Bilan de validation (`07-cahier-de-recette.md`)
* **25 cas de test exécutés (`R-01` à `R-25`)** couvrant l'ensemble des User Stories `US1` à `US9` et des règles de sécurité/notification
* **Résultat : 25 / 25 `Validé / OK`** sur base PostgreSQL isolée et navigateur réel (`R-01` à `R-24`) + vérification HTTP `409` sur `DELETE /api/admin/commandes/1` (`R-25`)
* **Application déployée en ligne** : `https://projet1-lilac.vercel.app`

### Pistes d'évolution futures (hors MVP actuel)
* Ouverture d'un créneau de **précommande dès 08h00** (besoin *TECHER*)
* Mise en avant du **surplus vers 18h00** sur le site
* Stockage d'images externe (**Vercel Blob**, **Cloudinary** ou **Cloudflare R2**) si le catalogue dépasse quelques plats quotidiens
