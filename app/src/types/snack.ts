/**
 * Modèles TypeScript partagés de l'application Snack Traiteur — M. PAYET.
 * Centralise les types utilisés entre les routes API, les requêtes PostgreSQL et l'UI.
 */

/** Allergène déclaré sur une fiche repas (ex. Poisson, Gluten). */
export interface Allergene {
  id: number;
  nom: string;
}

/**
 * Fiche repas du snack.
 * Règle métier M. PAYET : aucun champ de stock numérique, uniquement deux booléens :
 * - `actif` : affiche ou masque le plat sur la carte client ;
 * - `disponible` : indique s'il reste des barquettes (false = bouton grisé INDISPONIBLE).
 */
export interface Plat {
  id: number;
  nom: string;
  prix_cents: number;
  description: string | null;
  photo_url: string | null;
  actif: boolean;
  disponible: boolean;
  allergenes: Allergene[];
  created_at: string;
}

/** Ligne stockée localement dans le panier client (`localStorage`). */
export interface PanierItem {
  platId: number;
  nom: string;
  prix_cents: number;
  quantite: number;
}

/** Ligne figée d'une commande enregistrée (prix et nom conservés au moment de l'achat). */
export interface CommandeLigne {
  id: number;
  plat_id: number | null;
  nom_plat: string;
  quantite: number;
  prix_unitaire_cents: number;
}

/** Cycle de vie simplifié d'une commande client : en attente puis validée par le gérant. */
export type StatutCommande = "en_attente" | "validee";

/** Commande client complète avec consentement RGPD et détail des barquettes. */
export interface Commande {
  id: number;
  nom_client: string;
  telephone_client: string;
  consentement_rgpd: boolean;
  statut: StatutCommande;
  total_cents: number;
  created_at: string;
  lignes: CommandeLigne[];
}

/** Résumé léger d'une commande en attente utilisé pour les notifications gérant en temps réel. */
export interface PendingCommandeSummary {
  id: number;
  nom_client: string;
  total_cents: number;
  created_at: string;
  nb_articles: number;
}
