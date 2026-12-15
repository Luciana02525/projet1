# Compte rendu de réunion — M. PAYET (Snack Traiteur)

**Date :** 14 décembre 2026  
**Participant :** M. PAYET (gérant du snack)  
**Objectif du projet :** Créer un site web de commande de repas pour fluidifier la prise de commande et la préparation des barquettes de repas, tout en respectant une enveloppe budgétaire contrainte.

---

## 1. Synthèse des priorités pour l'application (MVP)

Compte tenu du **budget de 400 € (hébergement + main-d'œuvre)** et du manque de temps du gérant, les besoins recueillis sont classés par ordre de priorité :

| Niveau | Périmètre | Justification métier |
| :--- | :--- | :--- |
| **P1 — Critique (Indispensable)** | • Site **multiplateforme / mobile-first** (gestion par M. PAYET depuis son téléphone)<br>• **Catalogue & fiches repas** faciles à créer/modifier (Photo, Nom, Prix, Description optionnelle, **Allergènes**)<br>• **Bouton simple de disponibilité** (« Disponible » / « Indisponible » en un clic, sans gestion de stock chiffrée)<br>• **Créneau de commande** configuré sur **10h00 – 11h00**<br>• **Notification et validation des commandes** par le gérant sur téléphone | Répond directement au cœur du problème : absorber le pic de **10h00–11h00** (~200 repas/midi), remplacer la prise de commande manuelle et éviter de vendre des barquettes épuisées. |
| **P2 — Important (Fluidité & Adoption)** | • **QR code** vers le site/menu (diffusion sur **Instagram** et sur place)<br>• **Message type** avec le lien du site envoyé aux clients qui appellent encore par téléphone | Permet de basculer progressivement la clientèle fidèle du téléphone vers la commande en ligne. |
| **P3 — Souhait / Optionnel (Selon budget)** | • **Envoi de notification de panier sur WhatsApp** (« si possible ») | À évaluer selon le coût d'intégration et de maintenance dans l'enveloppe de 400 € (une alternative simple type lien `wa.me` pré-rempli ou notification web/SMS/e-mail peut être envisagée si une API WhatsApp payante dépasse le budget). |

---

## 2. Informations organisées par thème

### Thème A — Rythme quotidien, horaires et volumétrie
- **06h00 :** début de la préparation des repas par le gérant.
- **10h00 – 11h00 :** **fenêtre de prise de commande** (pic d'appels téléphoniques). Le gérant doit gérer en parallèle les **commandes physiques sur place** et la **réservation des barquettes commandées plus tôt**.
- **Service du midi :** environ **200 repas** par jour.
- **14h00 :** fermeture du snack.
- **~18h00 :** vente du surplus de produits.
- **Gestion des quantités :** le gérant **ne calcule ni les stocks ni les quantités** en amont.

### Thème B — Offre culinaire et fiches repas
- **Offre journalière :** **3 à 4 caris** par jour, incluant un **repas spécial poisson**.
- **Création / modification des fiches repas :**
  - Le site doit être conçu pour une **modification rapide et simple** via un formulaire.
  - La **photo** est prise directement au moment de la création du repas.
- **Contenu obligatoire / attendu d'une fiche repas :**
  1. **Photo**
  2. **Nom** du plat
  3. **Prix**
  4. **Description** *(facultative, « si voulue »)*
  5. **Liste des allergènes**
  6. **Statut de disponibilité** clairement indiqué

### Thème C — Gestion de la disponibilité des barquettes
- **Principe retenu (sans compteur de stock) :** lorsqu'il n'y a plus ou presque plus de barquettes (ou de repas à livrer/servir), M. PAYET juge lui-même sa capacité de service restante.
- **Action attendue dans l'outil :**
  - Un **bouton simple** permet au gérant de basculer immédiatement un repas en **« Indisponible »** lorsqu'il n'y en a plus.
  - Tant qu'il reste des barquettes, **rien de particulier n'est affiché** (le plat reste simplement commandable).

### Thème D — Parcours de commande, validation et notifications
- **Accès multiplateforme :** le site internet doit fonctionner aussi bien pour les clients (commande) que pour M. PAYET sur **téléphone** (administration, réception et validation).
- **Flux de commande :**
  - Commande / réservation sur le créneau **10h00 – 11h00**.
  - **Notification** reçue par le gérant et **validation manuelle** de la commande par celui-ci.
  - **Notification de panier sur WhatsApp** souhaitée (« si possible »).
- **Usage du QR code :**
  - Mention en réunion : *« QR code soit pour réserver soit [...] »* *(usage secondaire à préciser avec M. PAYET)*.

### Thème E — Communication et redirection de la clientèle
- **Réseaux sociaux :** publication du **QR code sur Instagram** pour informer et orienter la clientèle.
- **Transition téléphone → web :** pour tout client continuant d'appeler pour commander, envoi d'un **message contenant le lien du site internet**.

### Thème F — Budget et contraintes de réalisation
- **Enveloppe globale :** **400 €** couvrant à la fois **l'hébergement et la main-d'œuvre**.
- **Impact technique :** privilégier une architecture très légère, à hébergement gratuit ou très faible coût, sans dépendance coûteuse (notamment sur les passerelles SMS/WhatsApp payantes) et avec une interface d'administration mobile minimaliste.

---

## 3. Points à confirmer / clarifier suite à la réunion

1. **Usage exact du QR code** : la phrase *« QRcode soit pour réserver soit ... »* est restée incomplète — préciser le second cas d'usage envisagé (ex. consultation simple du menu sur place vs réservation/commande).
2. **Mode de commande WhatsApp** : vérifier si un envoi vers WhatsApp via un lien direct gratuit (`wa.me` avec récapitulatif du panier pré-rempli) convient, ou si une véritable notification automatique serveur est attendue (impact fort sur le budget de 400 €).
3. **Gestion du surplus de 18h00** : confirmer si la vente du surplus à 18h00 reste exclusivement physique sur place ou doit aussi apparaître sur le site.
4. **Règles du créneau 10h00 – 11h00** : confirmer si les commandes en ligne sont strictement bloquées en dehors de 10h00–11h00 ou si la pré-commande avant 10h00 est autorisée.
