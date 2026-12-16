export interface Allergene {
  id: number;
  nom: string;
}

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

export interface PanierItem {
  platId: number;
  nom: string;
  prix_cents: number;
  quantite: number;
}

export interface CommandeLigne {
  id: number;
  plat_id: number | null;
  nom_plat: string;
  quantite: number;
  prix_unitaire_cents: number;
}

export type StatutCommande = "en_attente" | "validee";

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
