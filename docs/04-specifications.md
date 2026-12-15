# Spécifications fonctionnelles & Backlog — Snack Traiteur (M. PAYET)

Ce document décline les 5 étapes de conception fonctionnelle à partir du [cadrage (01-cadrage.md)](./01-cadrage.md), du [compte rendu client (02-compte-rendu.md)](./02-compte-rendu.md) et des [profils utilisateurs (03-utilisateur.md)](./03-utilisateur.md).

---

## 1. Diagramme de cas d'utilisation

- **Cadre du système** : Application web multiplateforme Snack Traiteur.
- **Acteurs externes** :
  - **Client** (*Robert*, *TECHER*, *Jacarandas* — consultation et commande sur mobile ou tablette).
  - **Gérant (M. PAYET)** (gestion du menu, disponibilité et validation des commandes sur téléphone).
  - **Service WhatsApp** (acteur externe optionnel, conditionné au budget de 400 €).
- **Relations** : `«include»` désigne une étape obligatoire ; `«extend»` désigne une étape optionnelle ou conditionnelle.

```mermaid
flowchart LR
    Client["Client"]
    Gerant["Gérant (M. PAYET)"]
    WhatsApp["Service WhatsApp"]

    subgraph App["Application Snack Traiteur"]
        UC1["Consulter les plats du jour et allergènes"]
        UC2["Commander une barquette"]
        UC3["Notifier le panier sur WhatsApp"]
        UC4["Se connecter"]
        UC5["Créer / modifier une fiche repas"]
        UC6["Mettre un plat en « Indisponible »"]
        UC7["Valider / suivre les commandes"]
    end

    Client --> UC1
    Client --> UC2
    UC3 -. "«extend»" .-> UC2
    UC3 --- WhatsApp

    Gerant --> UC5
    Gerant --> UC6
    Gerant --> UC7
    UC5 -. "«include»" .-> UC4
    UC6 -. "«include»" .-> UC4
    UC7 -. "«include»" .-> UC4
```

> *Note : le QR code (Instagram / sur place) et l'envoi du lien par message aux clients appelant par téléphone sont des points d'entrée externes qui redirigent vers le cas d'utilisation « Consulter les plats du jour et allergènes ».*

---

## 2. Du cas d'utilisation aux User Stories

Chaque cas d'utilisation est découpé en User Stories au format : *En tant que [rôle], je veux [action] afin de [bénéfice].*

| Cas d'utilisation | ID | User Story |
| :--- | :---: | :--- |
| **Consulter les plats du jour et allergènes** | **US1** | En tant que client (*Robert*, *Jacarandas*), je veux voir immédiatement les 3 à 4 plats du jour avec photo, nom, prix, description optionnelle et allergènes sur mobile ou tablette afin de choisir rapidement et sans risque d'allergie. |
| **Consulter les plats du jour et allergènes** | **US2** | En tant que client pressé (*Jacarandas*), je veux voir clairement quels plats sont passés en « Indisponible » afin de ne pas perdre de temps sur un plat épuisé. |
| **Commander une barquette** | **US3** | En tant que client (*Robert*), je veux commander et réserver ma barquette en moins d'une minute afin de la récupérer au plus vite le midi. |
| **Commander une barquette** | **US4** | En tant que salarié (*TECHER*), je veux savoir clairement si le créneau 10h00–11h00 est ouvert ou si une précommande est possible afin de ne pas rater mon repas. |
| **Notifier le panier sur WhatsApp** | **US5** | En tant que client, je veux recevoir un récapitulatif de mon panier sur WhatsApp afin de conserver facilement la trace de ma commande. |
| **Se connecter** | **US6** | En tant que gérant (M. PAYET), je veux me connecter simplement à mon espace depuis mon téléphone afin de sécuriser la gestion de mes plats et de mes commandes. |
| **Créer / modifier une fiche repas** | **US7** | En tant que gérant (M. PAYET), je veux créer ou modifier facilement une fiche repas via un formulaire (photo prise sur place, nom, prix, description facultative, liste des allergènes) afin de publier le menu dès 06h00. |
| **Mettre un plat en « Indisponible »** | **US8** | En tant que gérant (M. PAYET), je veux basculer un plat en « Indisponible » en un seul clic (sans calculer de stocks) afin d'arrêter les commandes dès qu'il n'y a presque plus de barquettes. |
| **Valider / suivre les commandes** | **US9** | En tant que gérant (M. PAYET), je veux recevoir une notification et valider chaque commande depuis mon téléphone afin de préparer les barquettes sans être débordé par les appels entre 10h00 et 11h00. |

---

## 3. Critères d'acceptation (Given / When / Then)

Ces critères décrivent le comportement vérifiable attendu et serviront de base au cahier de recette.

- **US1 — Affichage des fiches repas et allergènes**
  - *Étant donné* un plat créé avec photo, nom, prix et liste d'allergènes, et toujours en stock,  
    *Quand* un client consulte le site sur mobile ou tablette,  
    *Alors* la fiche repas s'affiche avec ces informations et aucune mention particulière de quantité restante n'apparaît.

- **US2 — Affichage du statut « Indisponible »**
  - *Étant donné* un plat marqué « Indisponible » par M. PAYET,  
    *Quand* un client consulte le menu du jour,  
    *Alors* le plat apparaît comme « Indisponible » et ne peut plus être ajouté au panier.

- **US3 — Commande rapide client**
  - *Étant donné* un ou plusieurs plats disponibles dans le menu,  
    *Quand* le client sélectionne sa barquette, renseigne ses coordonnées et valide sa commande,  
    *Alors* la commande est enregistrée et un écran de confirmation s'affiche immédiatement.

- **US4 — Information sur les horaires de commande**
  - *Étant donné* le créneau de commande fixé entre 10h00 et 11h00,  
    *Quand* le client accède à l'interface de commande,  
    *Alors* l'horaire de prise de commande est affiché clairement avant la validation.

- **US5 — Récapitulatif panier sur WhatsApp**
  - *Étant donné* une commande validée par le client et l'option WhatsApp activée,  
    *Quand* le client clique sur le bouton de suivi/envoi WhatsApp (ou finalise le panier),  
    *Alors* le récapitulatif de son panier est prérempli ou transmis sur WhatsApp.

- **US6 — Connexion gérant**
  - *Étant donné* un accès gérant protégé par identifiant/mot de passe,  
    *Quand* M. PAYET saisit ses identifiants valides depuis son téléphone,  
    *Alors* il accède à l'interface d'administration des fiches repas et des commandes.

- **US7 — Création / modification rapide d'une fiche repas**
  - *Étant donné* que M. PAYET est connecté sur son interface mobile,  
    *Quand* il remplit le formulaire (photo, nom, prix, liste des allergènes, description facultative) et enregistre,  
    *Alors* la fiche repas est créée ou mise à jour immédiatement sur le menu client.

- **US8 — Bouton 1-clic d'indisponibilité**
  - *Étant donné* un plat actuellement disponible dans la liste gérant,  
    *Quand* M. PAYET appuie sur le bouton d'indisponibilité,  
    *Alors* le statut passe immédiatement à « Indisponible » côté client sans aucune saisie de quantité de stock.

- **US9 — Notification et validation des commandes**
  - *Étant donné* qu'un client vient de soumettre une commande,  
    *Quand* la commande arrive dans l'espace gérant,  
    *Alors* M. PAYET reçoit une notification et peut changer son statut en « Validée » depuis son téléphone.

---

## 4. Priorisation (MoSCoW + Story Mapping)

La priorisation tient compte du **budget maximal de 400 €** (hébergement + main-d'œuvre), du **manque de temps de M. PAYET** et de **l'absence de calcul de stock**.

### Classification MoSCoW

| Priorité | Éléments | Justification |
| :--- | :--- | :--- |
| **Must** *(Indispensable — MVP)* | • Menu responsive mobile/tablette (3–4 caris, photo, prix, allergènes)<br>• Commande rapide client (avec mention RGPD sur le téléphone)<br>• Connexion gérant + formulaire de fiche repas<br>• Bouton 1-clic « Indisponible »<br>• Notification et validation des commandes côté gérant<br>• QR code pointant vers le site | Cœur nécessaire pour fluidifier le service de 10h00–11h00, respecter les obligations allergènes/RGPD et rester sous les 400 €. |
| **Should** *(Important, le MVP tient sans)* | • Notification panier via lien WhatsApp (`wa.me` gratuit)<br>• Rappel visuel du créneau de commande 10h00–11h00 | Améliore la fluidité client sans alourdir le budget ni la gestion. |
| **Could** *(Bonus si budget/temps)* | • Précommande dès 08h00 (besoin de *TECHER*)<br>• Mise en avant du surplus vers 18h00<br>• Envoi automatique via API WhatsApp | Nécessite de trancher les règles métier ou présente un risque de dépassement du budget de 400 €. |
| **Won't** *(Écarté)* | • Calcul automatique des stocks et quantités de barquettes<br>• Paiement en ligne complexe | M. PAYET ne souhaite pas gérer les quantités/stocks et le budget ne permet pas d'intégrations lourdes. |

### Story Mapping et ligne de coupe MVP

```text
Activités :   [Découvrir le menu]   [Commander]         [Gérer l'offre]          [Traiter les commandes]
---------------------------------------------------------------------------------------------------------
MVP (Must)  | US1 Menu + allergènes | US3 Commande <1m  | US6 Connexion gérant   | US9 Notif + validation
            | US2 Statut indispo    |                   | US7 Fiche repas rapide |     par téléphone
            | QR code vers le site  |                   | US8 Bouton 1-clic      |
============|=======================|===================|========================|=======================  <-- LIGNE DE COUPE MVP
Should      | US4 Rappel horaire    | US5 Lien WhatsApp |                        |
Could       | Surplus 18h00         | Précommande 08h00 |                        | API WhatsApp payante
```

---

## 5. Backlog produit

Liste ordonnée par priorité et dépendance logique de réalisation :

| Ordre | Élément | Priorité | État |
| :---: | :--- | :---: | :--- |
| 1 | Mise en place de l'hébergement léger et interface responsive (mobile + tablette, budget ≤ 400 €) | Must | Prêt |
| 2 | Authentification simple de M. PAYET sur mobile (`US6`) | Must | Prêt |
| 3 | Formulaire de création / modification de fiche repas (photo, nom, prix, description, allergènes) (`US7`) | Must | Prêt |
| 4 | Affichage client des plats du jour et des allergènes (`US1`, `US2`) | Must | Prêt |
| 5 | Bouton 1-clic gérant pour passer un plat en « Indisponible » (`US8`) | Must | Prêt |
| 6 | Tunnel de commande rapide client + mention RGPD sur le téléphone (`US3`) | Must | Prêt |
| 7 | Notification et validation des commandes côté M. PAYET (`US9`) | Must | Prêt |
| 8 | Génération du QR code pour Instagram et l'affichage sur place | Must | À détailler *(confirmer le 2e usage du QR code)* |
| 9 | Gestion stricte du créneau 10h00–11h00 vs ouverture dès 08h00 (`US4`) | Should | À détailler *(à trancher avec M. PAYET)* |
| 10 | Notification de panier sur WhatsApp (`US5`) | Should | À détailler *(lien `wa.me` gratuit vs API payante)* |
| 11 | Affichage du surplus à prix réduit vers 18h00 sur le site | Could | Idée |
| 12 | Précommande dès 08h00 pour les salariés (*TECHER*) | Could | Idée |
| 13 | Calcul automatique des stocks et quantités de barquettes | Won't | Écarté |
