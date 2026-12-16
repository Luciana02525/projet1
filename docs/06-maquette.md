# Maquettes & Wireframes — Snack Traiteur (M. PAYET)

Ce document centralise le lien vers les maquettes Figma, le schéma de navigation entre les écrans et l'aperçu vectoriel issu de [04-specifications.md](./04-specifications.md).

---

## 1. Accès aux maquettes

* **Lien Figma :** [Ouvrir les wireframes sur Figma](https://www.figma.com/design/PYfMjJ8UFU6Wuhx0Jng0Sh/Snack-Traiteur---Wireframes?node-id=3-1692&t=9p3ydBtmgGPVvDNG-1)
* **Source vectorielle locale :** [snack-traiteur-wireframes.svg](./wireframes/snack-traiteur-wireframes.svg)

---

## 2. Schéma de navigation des écrans

```mermaid
flowchart LR
    subgraph Client["Parcours Client (Robert, TECHER, Jacarandas)"]
        E1A["1A. Menu Client (Mobile 390x844)"]
        E1B["1B. Menu Client (Tablette 834x1194)"]
        E1C["1C. Menu Client (PC 1440x900)"]
        E2["2. Validation Commande et Confirmation"]
    end

    subgraph Gerant["Parcours Gerant (M. PAYET)"]
        E3["3. Connexion Gerant"]
        E4["4. Gestion des Plats"]
        E4A["4A. Formulaire Fiche Repas"]
        E5["5. Suivi et Validation Commandes"]
    end

    E1A -- "Bouton Finaliser" --> E2
    E1B -- "Bouton Finaliser" --> E2
    E1C -- "Panier lateral" --> E2

    E1A -. "Lien discret bas de page" .-> E3
    E1B -. "Lien discret bas de page" .-> E3
    E1C -. "Lien discret pied de page" .-> E3

    E3 -- "Connexion valide" --> E4
    E4 -- "Onglet Commandes" --> E5
    E5 -- "Onglet Mes Plats" --> E4
    E4 -- "+ Nouveau plat ou Modifier" --> E4A
    E4A -- "Enregistrer ou Annuler" --> E4
```

---

## 3. Aperçu du schéma des wireframes

![Schéma des wireframes Snack Traiteur](./wireframes/snack-traiteur-wireframes.svg)

---

## 4. Inventaire des écrans

| Vue | Format | Utilisateur cible | Éléments clés |
| :--- | :--- | :--- | :--- |
| **1A** | Mobile (`390×844`) | *Robert*, *TECHER* | Bandeau horaire `10h00–11h00`, fiches repas (photo, nom, prix, description, allergènes, `INDISPONIBLE`), barre panier fixe, lien discret `Acces gerant` en bas de page. |
| **1B** | Tablette (`834×1194`) | *Jacarandas* | Grille 2 colonnes des 3–4 caris du jour, repérage immédiat du repas spécial poisson et des statuts `INDISPONIBLE`, lien discret `Acces gerant` en bas de page. |
| **1C** | PC (`1440×900`) | Client sur ordinateur | Grille 2×2 des plats à gauche, panier et formulaire rapide dans un panneau latéral à droite, lien discret `Acces gerant` en pied de page. |
| **2** | Mobile (`390×844`) | Client | Récapitulatif panier, nom/prénom, téléphone, case **RGPD**, validation et aperçu de confirmation (avec bouton WhatsApp). |
| **3** | Mobile (`390×844`) | *M. PAYET* | Formulaire simple d'authentification (`Identifiant`, `Mot de passe`). |
| **4** | Mobile (`390×844`) | *M. PAYET* | Onglets `Mes Plats` / `Commandes`, bouton `+ Nouveau plat du jour`, cartes plats avec `Modifier`, bascule `Actif / Pas actif` et bouton `Passer en INDISPONIBLE` / `Remettre DISPONIBLE`. |
| **4A** | Mobile (`390×844`) | *M. PAYET* | Formulaire fiche repas : photo, nom, prix, description facultative, allergènes existants + champ d'ajout d'un nouvel allergène, boutons `Enregistrer le plat` et `Annuler l'ajout du plat`. |
| **5** | Mobile (`390×844`) | *M. PAYET* | Notification nouvelle commande, liste des commandes reçues avec bouton `Valider la commande`. |
