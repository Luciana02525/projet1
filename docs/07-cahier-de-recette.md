# Le cahier de recette — Snack Ti' Payet (M. PAYET)

**Un cas de test par critère d'acceptation** pour vérifier l'ensemble des parcours clients et gérant de l'application **Snack Ti' Payet** avant mise en service.

> **Documents liés :** [04-specifications.md](./04-specifications.md) (User Stories et critères d'acceptation) · [06-maquette.md](./06-maquette.md) (écrans `1A` à `5`) · [07-documentation-projet.md](./07-documentation-projet.md) (architecture, routes API et sécurité).

---

## Prérequis & règles d'exécution

* **Environnement de test :** application démarrée en local (`npm run dev` ou `compose.yaml`) ou sur l'environnement de préproduction Vercel connecté à PostgreSQL (Neon).
* **Données de test :** base initialisée avec le jeu d'exemple (*Rougaille saucisse*, *Riz frit poulet caramélisé*, *Poisson capitaine frit* avec allergène `Poisson`, *Cari porc* initialement indisponible) et compte gérant configuré via les variables d'environnement.
* **Légende des statuts :**
  * `À tester` : cas de test prêt à être exécuté lors de la campagne de recette.
  * `Validé / OK` : comportement obtenu conforme au résultat attendu.
  * `Refusé / KO` : écart constaté (anomalie à corriger avant livraison).

---

## 1. Parcours Client — Consultation du menu (Vues 1A, 1B, 1C)

| Id | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **R-01** | **US1** — Affichage des fiches repas et allergènes | Ouvrir `/` sur mobile (`390×844`), tablette (`834×1194`) et PC (`1440×900`) | La grille s'adapte (1 col mobile, 2 cols tablette/PC) et affiche les plats actifs avec photo, nom, prix, description éventuelle et badges d'allergènes | — | À tester |
| **R-02** | **US1** — Aucun stock numérique | Inspecter les fiches repas disponibles sur `/` et le formulaire `/admin/plats/nouveau` | Aucune quantité ou jauge de barquettes restantes n'est affichée ni saisie : tant qu'un plat est disponible, rien de particulier n'est mentionné | — | À tester |
| **R-03** | **US2** — Affichage du statut « Indisponible » | Consulter `/` alors qu'un plat actif est marqué `disponible = false` (ex. *Cari porc*) | La carte est atténuée, porte la pastille `INDISPONIBLE` et le bouton `INDISPONIBLE` est désactivé (`disabled`) : ajout au panier impossible | — | À tester |
| **R-04** | **US4** — Information sur les horaires de commande | Accéder à `/` depuis un mobile, une tablette ou un PC | L'en-tête affiche clairement `Commandes ouvertes : 09h00 - 12h30 • Fermeture à 14h00` avant toute validation | — | À tester |

---

## 2. Parcours Client — Panier, Commande, RGPD & WhatsApp (Vues 1A/1B/1C & 2)

| Id | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **R-05** | **US3** — Ajout au panier et persistance | Sur `/`, cliquer sur `Commander` sur un plat disponible, puis ajuster la quantité (`+` / `-`) et recharger la page | Le bouton affiche `(N dans le panier)`, le compteur/total se met à jour et le panier est conservé via `localStorage` | — | À tester |
| **R-06** | **US3** — Commande rapide client (Mobile / Tablette) | Sur mobile ou tablette, cliquer sur `Finaliser` (`/commander`), saisir `Nom / Prénom`, `Téléphone`, cocher la case RGPD et cliquer sur `Valider ma commande` | `POST /api/commandes` répond `201`, le panier est vidé et l'écran affiche `Commande #<id> envoyée` avec le récapitulatif | — | À tester |
| **R-07** | **US3** — Commande rapide client (PC) | Sur PC (`>= lg`), remplir le formulaire dans le panneau latéral `Mon Panier` sur `/` et cliquer sur `Valider ma commande` | La commande est enregistrée sans changer de page et le panneau latéral affiche `Commande #<id> envoyée` | — | À tester |
| **R-08** | **US3** — Validation coordonnées et consentement RGPD | Tenter de valider avec un panier vide, un téléphone à moins de 8 chiffres ou sans cocher la case RGPD | Soumission bloquée (bouton désactivé si panier vide, sinon erreur `400` affichée à l'écran) ; aucune commande enregistrée | — | À tester |
| **R-09** | **US3** — Contrôle serveur si plat passé indisponible | Mettre un plat dans le panier, le passer en `INDISPONIBLE` côté gérant, puis cliquer sur `Valider ma commande` | L'API refuse la commande (`409`) et affiche le message indiquant que le plat n'est plus disponible | — | À tester |
| **R-10** | **US5** — Récapitulatif panier sur WhatsApp | Après confirmation (`Commande #<id> envoyée`), cliquer sur `Envoyer mon panier sur WhatsApp` | Un lien `wa.me` s'ouvre dans un nouvel onglet avec le récapitulatif pré-rempli (`#id`, nom, téléphone, plats et total) | — | À tester |

---

## 3. Parcours Gérant — Accès discret & Authentification (Vue 3)

| Id | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **R-11** | **US6** — Accès discret depuis la vitrine | Faire défiler `/` jusqu'au pied de page et cliquer sur `Snack Ti' Payet • Accès gérant` | Le navigateur ouvre la page de connexion `/admin/login` | — | À tester |
| **R-12** | **US6** — Protection des pages et API gérant | Sans session, ouvrir `/admin` ou `/admin/commandes`, puis appeler `GET /api/admin/commandes` | Les pages `/admin/**` redirigent vers `/admin/login` et les routes `/api/admin/**` retournent `401 Authentification requise.` | — | À tester |
| **R-13** | **US6** — Refus d'identifiants invalides | Sur `/admin/login`, saisir un mauvais identifiant ou mot de passe et valider | Un message d'erreur s'affiche et aucun cookie de session n'est émis | — | À tester |
| **R-14** | **US6** — Connexion gérant et déconnexion | Sur `/admin/login`, saisir les identifiants valides puis valider ; ensuite cliquer sur `Quitter` | Redirection vers `/admin` avec cookie `HttpOnly` valide ; `Quitter` appelle `POST /api/auth/logout` et renvoie vers `/admin/login` | — | À tester |

---

## 4. Parcours Gérant — Fiches repas & Disponibilité 1-clic (Vues 4 & 4A)

| Id | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **R-15** | **US7** — Création d'une fiche repas | Sur `/admin`, cliquer sur `Nouveau plat du jour`, charger une photo, saisir Nom, Prix (`€`), Description optionnelle, cocher des allergènes puis `Enregistrer le plat` | La photo est redimensionnée (`640 px`), `POST /api/admin/plats` crée la fiche et le plat s'affiche dans `/admin` et sur `/` | — | À tester |
| **R-16** | **US7** — Ajout d'un nouvel allergène | Sur `/admin/plats/nouveau`, saisir un nouvel allergène dans `Ajouter un nouvel allergène :` et cliquer sur `Ajouter` | `POST /api/admin/allergenes` crée l'allergène, l'ajoute à la liste triée et le coche automatiquement | — | À tester |
| **R-17** | **US7** — Modification et annulation de fiche | Sur `/admin`, cliquer sur `Modifier`, changer le prix puis `Enregistrer le plat` ; rouvrir et cliquer sur `Annuler la modification` (ou `Annuler l'ajout du plat`) | Le prix est mis à jour sur `/` (sans modifier les commandes passées) ; l'annulation renvoie sur `/admin` sans sauvegarde | — | À tester |
| **R-18** | **US8** — Bascule visibilité `Actif / Pas actif` | Sur `/admin`, cliquer sur `Actif (clic : Pas actif)` puis sur `Pas actif (clic : Actif)` | Le statut bascule sans rechargement : `Pas actif` affiche `MASQUÉ DU MENU` côté admin et retire le plat de `/` | — | À tester |
| **R-19** | **US8** — Bouton 1-clic d'indisponibilité | Sur `/admin`, cliquer sur `Passer en INDISPONIBLE`, vérifier `/`, puis cliquer sur `Remettre DISPONIBLE` | Le plat passe immédiatement à `INDISPONIBLE` sur `/` sans saisie de stock, puis redevient commandable au second clic | — | À tester |

---

## 5. Parcours Gérant — Notifications temps réel, Validation & Suppression (Vue 5)

| Id | US liée | Étapes | Résultat attendu | Obtenu | Statut |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **R-20** | **US9** — Alerte temps réel d'une nouvelle commande | Garder `/admin` ou `/admin/commandes` ouvert, puis valider une commande client sur `/` dans un autre onglet | Sous ~5 s, `Commandes (N)` et le titre d'onglet s'incrémentent, un toast `Nouvelle commande #<id>` apparaît, le carillon sonne (si activé) et une alerte navigateur est émise (si autorisée) | — | À tester |
| **R-21** | **US9** — Réglage sonnerie et alertes navigateur | Dans l'en-tête `/admin`, cliquer sur `Sonnerie activée` puis sur `Activer les alertes navigateur` | Le bouton son bascule en `Sonnerie coupée` et l'état navigateur affiche `Alertes navigateur actives` (ou `Alertes bloquées par le navigateur` si refusées) | — | À tester |
| **R-22** | **US9** — Validation d'une commande | Cliquer sur `Voir et valider` sur le toast (ou ouvrir `/admin/commandes`), puis cliquer sur `Valider la commande` | `PATCH /api/admin/commandes/[id]` passe le statut à `Validée`, le compteur `Commandes (N)` décrémente et l'alerte toast disparaît | — | À tester |
| **R-23** | **US9** — Rappel téléphonique rapide | Sur une carte de commande dans `/admin/commandes`, cliquer sur le badge téléphone du client | Le lien `tel:<numéro>` ouvre le composeur téléphonique du terminal | — | À tester |
| **R-24** | **US9** — Suppression en 2 étapes d'une commande validée | Sur une commande `Validée`, cliquer sur `Supprimer` → `Annuler`, puis `Supprimer` → `Confirmer` | `Annuler` ferme la confirmation sans supprimer ; `Confirmer` appelle `DELETE /api/admin/commandes/[id]` et retire la commande | — | À tester |
| **R-25** | **US9** — Protection des commandes en attente contre la suppression | Vérifier une commande `En attente de validation` dans `/admin/commandes` et tester `DELETE /api/admin/commandes/[id]` directement | Aucun bouton `Supprimer` n'est affiché tant qu'elle est en attente, et l'API retourne `409 Conflict` | — | À tester |
