# Utilisateurs & Personas — Snack Traiteur (M. PAYET)

Ce document présente les **3 personas** identifiés pour l'application de commande de repas du Snack Traiteur, ainsi que les enseignements clés pour la conception du site.

---

## 1. Le persona

### Persona 1 — Robert
| Critère | Détails |
| :--- | :--- |
| **Qui ?** | **Robert**, 19 ans — Étudiant |
| **Contexte d'utilisation** | Utilise l'application à **10h45** depuis **l'école** *(pendant la fenêtre de commande 10h00–11h00)*. |
| **Objectif** | Commander un **rougaille saucisse**. |
| **Frustration** | Veut pouvoir obtenir sa commande **dans la minute** pour manger au plus vite sans attendre sur place. |
| **Rapport au numérique** | À l'aise avec l'outil informatique ; **préfère une interface mobile**. |
| **Phrase type** | *« J'ai faim, je veux manger le plus vite possible. »* |

---

### Persona 2 — TECHER
| Critère | Détails |
| :--- | :--- |
| **Qui ?** | **TECHER**, 39 ans — Salarié |
| **Contexte d'utilisation** | Utilise l'application à **11h20** depuis **son lieu de travail** *(après la fenêtre 10h00–11h00)*. |
| **Objectif** | Commander un **riz frit au poulet caramélisé**. |
| **Frustration** | N'a pas eu le temps de commander à temps et a **raté le rougaille saucisse** (déjà épuisé ou créneau dépassé). |
| **Rapport au numérique** | À l'aise avec l'outil informatique ; **préfère une interface mobile**. |
| **Phrase type** | *« Est-ce qu'il est possible de commander dès 08h00 ? »* |

---

### Persona 3 — Jacarandas
| Critère | Détails |
| :--- | :--- |
| **Qui ?** | **Jacarandas**, 24 ans — Professeur |
| **Contexte d'utilisation** | Utilise l'application à **12h00** depuis **l'école** *(au moment du service du midi)*. |
| **Objectif** | Commander un **riz brède, poisson capitaine frit** *(correspond au repas spécial poisson)*. |
| **Frustration** | N'a pas eu le temps de commander à temps chez d'autres snacks traiteurs et doit donc **trouver absolument un repas au poisson**. |
| **Rapport au numérique** | À l'aise avec l'outil informatique ; **préfère une interface de tablette**. |
| **Phrase type** | *« Il est déjà midi j'espère pouvoir trouver un repas au poisson »* |

---

## 2. Carte d'empathie

### Carte d'empathie — Robert (19 ans, étudiant)
| **Pense** *(avant d'aller au Snack Traiteur)* | **Voit** *(en arrivant au Snack Traiteur de M. PAYET)* |
| :--- | :--- |
| « Il faut que je mange vite avant la reprise des cours. Est-ce que mon rougaille saucisse est encore disponible si je commande maintenant ? » | Le **QR code** accessible sur place, M. PAYET très sollicité par les commandes du midi (téléphone et clients physiques), et les fiches repas du jour (3 à 4 caris). |
| **Dit** *(ce dont il a besoin / veut absolument)* | **Fait** *(action entreprise pour obtenir ce qu'il veut)* |
| *« J'ai faim, je veux manger le plus vite possible. »*<br>Veut absolument son **rougaille saucisse** et obtenir sa commande **dans la minute**. | Ouvre le site sur son **téléphone** à **10h45** depuis l'école (ou scanne le QR code) pour réserver sa barquette à l'avance et la récupérer sans attendre. |

---

### Carte d'empathie — TECHER (39 ans, salarié)
| **Pense** *(avant d'aller au Snack Traiteur)* | **Voit** *(en arrivant au Snack Traiteur de M. PAYET)* |
| :--- | :--- |
| « Je n'ai pas eu le temps de commander pendant mon travail entre 10h00 et 11h00… Est-ce qu'il va encore rester du rougaille saucisse à 11h20 ? » | Les plats déjà passés en **indisponible** (le rougaille saucisse est épuisé), les alternatives encore disponibles (riz frit au poulet caramélisé), et les clients qui récupèrent les barquettes réservées plus tôt. |
| **Dit** *(ce dont il a besoin / veut absolument)* | **Fait** *(action entreprise pour obtenir ce qu'il veut)* |
| *« Est-ce qu'il est possible de commander dès 08h00 ? »*<br>Veut pouvoir anticiper sa commande tôt et se rabat sur un **riz frit au poulet caramélisé**. | Utilise l'application sur **mobile** à **11h20** depuis son lieu de travail pour vérifier ce qu'il reste de disponible et commander son riz frit au poulet caramélisé. |

---

### Carte d'empathie — Jacarandas (24 ans, professeur)
| **Pense** *(avant d'aller au Snack Traiteur)* | **Voit** *(en arrivant au Snack Traiteur de M. PAYET)* |
| :--- | :--- |
| « Il est déjà midi et je n'ai pas eu le temps de commander à temps chez d'autres snacks traiteurs… J'espère que le Snack Traiteur de M. PAYET a encore un repas au poisson disponible. » | L'affluence du midi (~200 repas servis), le QR code sur place, et les fiches repas du jour indiquant clairement la disponibilité des plats (notamment le **repas spécial poisson**). |
| **Dit** *(ce dont il a besoin / veut absolument)* | **Fait** *(action entreprise pour obtenir ce qu'il veut)* |
| *« Il est déjà midi j'espère pouvoir trouver un repas au poisson »*<br>Doit absolument trouver un **repas au poisson** (**riz brède, poisson capitaine frit**). | Consulte le site via son interface de **tablette** à **12h00** depuis l'école pour vérifier immédiatement s'il reste du **poisson capitaine frit** et passer commande sans délai. |

---

## 3. Parcours des clients

### Parcours type (vue d'ensemble)
1. **Accès au site** : via le **QR code** (sur place ou sur Instagram), le lien reçu par message après un appel, ou directement sur mobile/tablette.
2. **Consultation du menu** : visualisation des **3 à 4 caris du jour** (Photo, Nom, Prix, Description, **Allergènes**) et du statut de disponibilité en temps réel.
3. **Commande / Réservation** : sélection des barquettes souhaitées (créneau cible **10h00 – 11h00**, sous réserve des disponibilités ensuite).
4. **Notification & Validation** : M. PAYET reçoit la notification sur son **téléphone** et valide la commande pour lancer/réserver la barquette.
5. **Retrait au Snack Traiteur** : récupération rapide de la barquette au comptoir avant **14h00** *(et bascule manuelle du plat en « Indisponible » par le gérant s'il n'y a plus de barquettes)*.

---

### Parcours 1 — Robert (19 ans, étudiant — 10h45 sur mobile)
*Scénario nominal : commande dans le créneau horaire (10h00–11h00) avec retrait express.*

| Étape | Action de Robert | Point de contact / Outil | Point d'attention / Ressenti |
| :--- | :--- | :--- | :--- |
| **1. Déclenchement** | A faim à l'école à **10h45** et veut manger vite à sa pause. | Smartphone (interface mobile) | Veut éviter la queue et la perte de temps au comptoir. |
| **2. Accès & choix** | Ouvre le site (lien enregistré ou QR code) et repère le **rougaille saucisse**. | Page menu (fiches repas : photo, prix, allergènes) | Vérifie en un coup d'œil que le plat est disponible. |
| **3. Commande** | Ajoute son rougaille saucisse et valide sa réservation de barquette. | Formulaire de commande mobile *(+ notification WhatsApp si activée)* | Parcours court en quelques clics. |
| **4. Validation** | Reçoit confirmation que sa commande est prise en compte par M. PAYET. | Notification côté gérant sur téléphone | Rassuré de savoir que sa barquette est mise de côté. |
| **5. Retrait** | Passe au snack et récupère sa barquette **dans la minute**. | Comptoir du Snack Traiteur | Satisfaction maximale : zéro attente. |

---

### Parcours 2 — TECHER (39 ans, salarié — 11h20 sur mobile)
*Scénario de contournement : connexion après 11h00 et adaptation face à un plat épuisé.*

| Étape | Action de TECHER | Point de contact / Outil | Point d'attention / Ressenti |
| :--- | :--- | :--- | :--- |
| **1. Déclenchement** | Se libère de son travail à **11h20** et cherche à déjeuner. | Smartphone (interface mobile) | Frustré de ne pas avoir pu commander plus tôt (souhaiterait commander dès **08h00**). |
| **2. Constat de rupture** | Consulte le menu et voit le **rougaille saucisse** marqué **« Indisponible »**. | Page menu (statut mis à jour par le bouton du gérant) | Déception évitée sur place grâce à l'information en temps réel. |
| **3. Repli** | Repère les plats encore disponibles et choisit un **riz frit au poulet caramélisé**. | Fiches repas disponibles (photo, prix, allergènes) | Besoin d'une règle claire sur la commande après 11h00 *(à confirmer avec M. PAYET)*. |
| **4. Commande / Confirmation** | Passe commande (si ouverte après 11h00) ou confirme sa venue selon les disponibilités affichées. | Site web / validation M. PAYET | Évite un appel téléphonique inutile pendant le rush. |
| **5. Retrait** | Passe récupérer son riz frit au poulet caramélisé au snack. | Comptoir du Snack Traiteur | Comble sa faim malgré l'heure tardive. |

---

### Parcours 3 — Jacarandas (24 ans, professeur — 12h00 sur tablette)
*Scénario de dernière minute : recherche ciblée d'un plat spécial poisson à midi.*

| Étape | Action de Jacarandas | Point de contact / Outil | Point d'attention / Ressenti |
| :--- | :--- | :--- | :--- |
| **1. Déclenchement** | Il est **12h00** à l'école ; n'a pas eu le temps de commander chez d'autres snacks traiteurs. | Tablette (interface tablette responsive) | Stress / urgence : doit absolument trouver un **repas au poisson**. |
| **2. Recherche immédiate** | Ouvre le site du Snack Traiteur de M. PAYET et cherche le **repas spécial poisson**. | Page menu (affichage adapté tablette) | Besoin de voir immédiatement si le **riz brède, poisson capitaine frit** est disponible. |
| **3. Vérification & Choix** | Vérifie la fiche repas (photo, prix, ingrédients/allergènes) et la disponibilité restante. | Fiche repas poisson | Soulagement si le plat n'est pas encore basculé en « Indisponible ». |
| **4. Commande / Validation** | Réserve sa barquette (si encore commandable à 12h00) avant de se déplacer. | Site web / téléphone de M. PAYET | Évite de se déplacer pour rien pendant sa pause de midi. |
| **5. Retrait** | Se rend au snack et récupère son **riz brède, poisson capitaine frit** avant **14h00**. | Comptoir du Snack Traiteur | Fidélisation d'une clientèle qui se tourne vers M. PAYET en dernier recours. |
