/**
 * Couche d'accès aux données PostgreSQL (requêtes SQL paramétrées `$1`, `$2`, ...).
 * Toutes les opérations passent par `ensureDbReady()` et utilisent des transactions
 * pour les écritures multi-tables (plats + allergènes, commandes + lignes).
 */
import { ensureDbReady } from "@/lib/db";
import type {
  Allergene,
  Commande,
  CommandeLigne,
  PendingCommandeSummary,
  Plat,
  StatutCommande,
} from "@/types/snack";

interface PlatRow {
  id: number;
  nom: string;
  prix_cents: number;
  description: string | null;
  photo_url: string | null;
  actif: boolean;
  disponible: boolean;
  created_at: string;
  allergenes: Allergene[] | null;
}

/** Normalise une ligne SQL `plats` en objet `Plat` typé. */
function mapPlatRow(row: PlatRow): Plat {
  return {
    id: row.id,
    nom: row.nom,
    prix_cents: row.prix_cents,
    description: row.description,
    photo_url: row.photo_url,
    actif: row.actif,
    disponible: row.disponible,
    created_at: new Date(row.created_at).toISOString(),
    allergenes: Array.isArray(row.allergenes) ? row.allergenes : [],
  };
}

/** Liste l'ensemble des allergènes disponibles par ordre alphabétique. */
export async function listAllergenes(): Promise<Allergene[]> {
  const pool = await ensureDbReady();
  const { rows } = await pool.query<Allergene>(
    "SELECT id, nom FROM allergenes ORDER BY nom ASC",
  );
  return rows;
}

/** Ajoute un nouvel allergène (ou retourne l'existant en cas de doublon de nom). */
export async function createAllergene(nom: string): Promise<Allergene> {
  const clean = nom.trim();
  const pool = await ensureDbReady();
  const { rows } = await pool.query<Allergene>(
    `INSERT INTO allergenes (nom) VALUES ($1)
     ON CONFLICT (nom) DO UPDATE SET nom = EXCLUDED.nom
     RETURNING id, nom`,
    [clean],
  );
  return rows[0];
}

/**
 * Retourne les plats avec leurs allergènes agrégés en JSON.
 * @param options.onlyActive Si `true`, filtre uniquement les plats visibles sur la carte client (`actif = TRUE`).
 */
export async function listPlats(options?: { onlyActive?: boolean }): Promise<Plat[]> {
  const pool = await ensureDbReady();
  const whereClause = options?.onlyActive ? "WHERE p.actif = TRUE" : "";
  const { rows } = await pool.query<PlatRow>(`
    SELECT
      p.id,
      p.nom,
      p.prix_cents,
      p.description,
      p.photo_url,
      p.actif,
      p.disponible,
      p.created_at,
      COALESCE(
        JSON_AGG(
          JSON_BUILD_OBJECT('id', a.id, 'nom', a.nom)
          ORDER BY a.nom
        ) FILTER (WHERE a.id IS NOT NULL),
        '[]'::json
      ) AS allergenes
    FROM plats p
    LEFT JOIN plat_allergenes pa ON pa.plat_id = p.id
    LEFT JOIN allergenes a ON a.id = pa.allergene_id
    ${whereClause}
    GROUP BY p.id
    ORDER BY p.disponible DESC, p.id ASC
  `);
  return rows.map(mapPlatRow);
}

/** Retourne un plat complet par son identifiant, ou `null` s'il n'existe pas. */
export async function getPlatById(id: number): Promise<Plat | null> {
  const pool = await ensureDbReady();
  const { rows } = await pool.query<PlatRow>(
    `
    SELECT
      p.id,
      p.nom,
      p.prix_cents,
      p.description,
      p.photo_url,
      p.actif,
      p.disponible,
      p.created_at,
      COALESCE(
        JSON_AGG(
          JSON_BUILD_OBJECT('id', a.id, 'nom', a.nom)
          ORDER BY a.nom
        ) FILTER (WHERE a.id IS NOT NULL),
        '[]'::json
      ) AS allergenes
    FROM plats p
    LEFT JOIN plat_allergenes pa ON pa.plat_id = p.id
    LEFT JOIN allergenes a ON a.id = pa.allergene_id
    WHERE p.id = $1
    GROUP BY p.id
    `,
    [id],
  );
  return rows[0] ? mapPlatRow(rows[0]) : null;
}

/** Données nécessaires à la création ou mise à jour d'une fiche repas. */
export interface UpsertPlatInput {
  nom: string;
  prix_cents: number;
  description: string | null;
  photo_url: string | null;
  allergene_ids: number[];
  actif?: boolean;
  disponible?: boolean;
}

/** Crée une fiche repas et ses associations d'allergènes dans une transaction SQL. */
export async function createPlat(input: UpsertPlatInput): Promise<Plat> {
  const pool = await ensureDbReady();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query<{ id: number }>(
      `INSERT INTO plats (nom, prix_cents, description, photo_url, actif, disponible)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        input.nom,
        input.prix_cents,
        input.description,
        input.photo_url,
        input.actif ?? true,
        input.disponible ?? true,
      ],
    );
    const platId = rows[0].id;
    for (const allergeneId of input.allergene_ids) {
      await client.query(
        "INSERT INTO plat_allergenes (plat_id, allergene_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [platId, allergeneId],
      );
    }
    await client.query("COMMIT");
    const created = await getPlatById(platId);
    if (!created) throw new Error("Plat introuvable après création");
    return created;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Met à jour les champs et allergènes d'une fiche repas existante. */
export async function updatePlat(id: number, input: UpsertPlatInput): Promise<Plat | null> {
  const pool = await ensureDbReady();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rowCount } = await client.query(
      `UPDATE plats
       SET nom = $2, prix_cents = $3, description = $4, photo_url = $5
       WHERE id = $1`,
      [id, input.nom, input.prix_cents, input.description, input.photo_url],
    );
    if (!rowCount) {
      await client.query("ROLLBACK");
      return null;
    }
    await client.query("DELETE FROM plat_allergenes WHERE plat_id = $1", [id]);
    for (const allergeneId of input.allergene_ids) {
      await client.query(
        "INSERT INTO plat_allergenes (plat_id, allergene_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [id, allergeneId],
      );
    }
    await client.query("COMMIT");
    return getPlatById(id);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Bascule rapidement `actif` (visible client) ou `disponible` (reste des barquettes). */
export async function patchPlatFlags(
  id: number,
  flags: { actif?: boolean; disponible?: boolean },
): Promise<Plat | null> {
  const pool = await ensureDbReady();
  const updates: string[] = [];
  const values: unknown[] = [id];
  if (typeof flags.actif === "boolean") {
    values.push(flags.actif);
    updates.push(`actif = $${values.length}`);
  }
  if (typeof flags.disponible === "boolean") {
    values.push(flags.disponible);
    updates.push(`disponible = $${values.length}`);
  }
  if (updates.length === 0) return getPlatById(id);

  const { rowCount } = await pool.query(
    `UPDATE plats SET ${updates.join(", ")} WHERE id = $1`,
    values,
  );
  if (!rowCount) return null;
  return getPlatById(id);
}

/**
 * Enregistre une commande client et ses lignes dans une transaction.
 * Recalcule systématiquement le total depuis les prix en base et rejette tout plat inactif/indisponible.
 */
export async function createCommande(input: {
  nom_client: string;
  telephone_client: string;
  consentement_rgpd: boolean;
  items: { platId: number; quantite: number }[];
}): Promise<Commande> {
  const pool = await ensureDbReady();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const platIds = input.items.map((i) => i.platId);
    const { rows: dbPlats } = await client.query<{
      id: number;
      nom: string;
      prix_cents: number;
      actif: boolean;
      disponible: boolean;
    }>(
      `SELECT id, nom, prix_cents, actif, disponible
       FROM plats
       WHERE id = ANY($1::int[])`,
      [platIds],
    );

    const platMap = new Map(dbPlats.map((p) => [p.id, p]));
    let totalCents = 0;
    const resolvedLines: {
      platId: number;
      nomPlat: string;
      quantite: number;
      prixUnitaireCents: number;
    }[] = [];

    for (const item of input.items) {
      const plat = platMap.get(item.platId);
      if (!plat || !plat.actif || !plat.disponible) {
        throw new Error(
          plat
            ? `Le plat « ${plat.nom} » n'est plus disponible.`
            : "Un plat sélectionné n'existe plus.",
        );
      }
      totalCents += plat.prix_cents * item.quantite;
      resolvedLines.push({
        platId: plat.id,
        nomPlat: plat.nom,
        quantite: item.quantite,
        prixUnitaireCents: plat.prix_cents,
      });
    }

    const { rows: cmdRows } = await client.query<{
      id: number;
      created_at: string;
    }>(
      `INSERT INTO commandes (nom_client, telephone_client, consentement_rgpd, statut, total_cents)
       VALUES ($1, $2, $3, 'en_attente', $4)
       RETURNING id, created_at`,
      [input.nom_client, input.telephone_client, input.consentement_rgpd, totalCents],
    );
    const commandeId = cmdRows[0].id;
    const createdAt = new Date(cmdRows[0].created_at).toISOString();

    const lignes: CommandeLigne[] = [];
    for (const line of resolvedLines) {
      const { rows: lineRows } = await client.query<{ id: number }>(
        `INSERT INTO commande_lignes (commande_id, plat_id, nom_plat, quantite, prix_unitaire_cents)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [commandeId, line.platId, line.nomPlat, line.quantite, line.prixUnitaireCents],
      );
      lignes.push({
        id: lineRows[0].id,
        plat_id: line.platId,
        nom_plat: line.nomPlat,
        quantite: line.quantite,
        prix_unitaire_cents: line.prixUnitaireCents,
      });
    }

    await client.query("COMMIT");

    return {
      id: commandeId,
      nom_client: input.nom_client,
      telephone_client: input.telephone_client,
      consentement_rgpd: input.consentement_rgpd,
      statut: "en_attente",
      total_cents: totalCents,
      created_at: createdAt,
      lignes,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Liste les commandes gérant en affichant d'abord celles `en_attente`, puis les plus récentes. */
export async function listCommandes(): Promise<Commande[]> {
  const pool = await ensureDbReady();
  const { rows } = await pool.query<{
    id: number;
    nom_client: string;
    telephone_client: string;
    consentement_rgpd: boolean;
    statut: StatutCommande;
    total_cents: number;
    created_at: string;
    lignes: CommandeLigne[] | null;
  }>(`
    SELECT
      c.id,
      c.nom_client,
      c.telephone_client,
      c.consentement_rgpd,
      c.statut,
      c.total_cents,
      c.created_at,
      COALESCE(
        JSON_AGG(
          JSON_BUILD_OBJECT(
            'id', cl.id,
            'plat_id', cl.plat_id,
            'nom_plat', cl.nom_plat,
            'quantite', cl.quantite,
            'prix_unitaire_cents', cl.prix_unitaire_cents
          )
          ORDER BY cl.id
        ) FILTER (WHERE cl.id IS NOT NULL),
        '[]'::json
      ) AS lignes
    FROM commandes c
    LEFT JOIN commande_lignes cl ON cl.commande_id = c.id
    GROUP BY c.id
    ORDER BY (c.statut = 'en_attente') DESC, c.created_at DESC
  `);

  return rows.map((r) => ({
    id: r.id,
    nom_client: r.nom_client,
    telephone_client: r.telephone_client,
    consentement_rgpd: r.consentement_rgpd,
    statut: r.statut,
    total_cents: r.total_cents,
    created_at: new Date(r.created_at).toISOString(),
    lignes: Array.isArray(r.lignes) ? r.lignes : [],
  }));
}

/** Compte le nombre de commandes en attente de validation pour le badge de navigation gérant. */
export async function countPendingCommandes(): Promise<number> {
  const pool = await ensureDbReady();
  const { rows } = await pool.query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM commandes WHERE statut = 'en_attente'",
  );
  return Number(rows[0]?.count ?? 0);
}

/** Met à jour le statut d'une commande (`en_attente` ou `validee`). */
export async function updateCommandeStatut(
  id: number,
  statut: StatutCommande,
): Promise<boolean> {
  const pool = await ensureDbReady();
  const { rowCount } = await pool.query(
    "UPDATE commandes SET statut = $2 WHERE id = $1",
    [id, statut],
  );
  return (rowCount ?? 0) > 0;
}

/**
 * Retourne un résumé léger des commandes `en_attente` (triées de la plus récente à la plus ancienne).
 * Utilisé par le polling temps réel de l'espace gérant pour détecter rapidement les nouvelles commandes.
 */
export async function listPendingCommandesSummary(): Promise<PendingCommandeSummary[]> {
  const pool = await ensureDbReady();
  const { rows } = await pool.query<{
    id: number;
    nom_client: string;
    total_cents: number;
    created_at: string;
    nb_articles: string;
  }>(`
    SELECT
      c.id,
      c.nom_client,
      c.total_cents,
      c.created_at,
      COALESCE(SUM(cl.quantite), 0)::text AS nb_articles
    FROM commandes c
    LEFT JOIN commande_lignes cl ON cl.commande_id = c.id
    WHERE c.statut = 'en_attente'
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `);

  return rows.map((r) => ({
    id: r.id,
    nom_client: r.nom_client,
    total_cents: r.total_cents,
    created_at: new Date(r.created_at).toISOString(),
    nb_articles: Number(r.nb_articles ?? 0),
  }));
}

/**
 * Supprime définitivement une commande déjà validée (`statut = 'validee'`).
 * Refuse la suppression si la commande est encore en attente afin d'éviter toute perte avant service.
 */
export async function deleteValidatedCommande(
  id: number,
): Promise<"deleted" | "not_found" | "not_validated"> {
  const pool = await ensureDbReady();
  const { rows } = await pool.query<{ statut: StatutCommande }>(
    "SELECT statut FROM commandes WHERE id = $1",
    [id],
  );

  if (rows.length === 0) {
    return "not_found";
  }

  if (rows[0].statut !== "validee") {
    return "not_validated";
  }

  // La clé étrangère `ON DELETE CASCADE` supprime automatiquement les lignes dans `commande_lignes`.
  const { rowCount } = await pool.query(
    "DELETE FROM commandes WHERE id = $1 AND statut = 'validee'",
    [id],
  );
  return (rowCount ?? 0) > 0 ? "deleted" : "not_found";
}
