/**
 * Pool de connexions PostgreSQL (Neon / Docker local) et initialisation idempotente du schéma.
 * Conserve un singleton `global.__snackPool` pour réutiliser les connexions en dev et serverless.
 */
import { Pool } from "pg";
import { hashPassword } from "@/lib/auth";

declare global {
  // eslint-disable-next-line no-var
  var __snackPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __snackSchemaReady: Promise<void> | undefined;
}

/**
 * Construit le pool `pg` en activant SSL automatiquement pour Neon (`neon.tech` ou `sslmode=require`).
 * Retire `sslmode` / `channel_binding` de l'URL afin d'éviter un conflit avec l'objet `ssl` de `pg`.
 */
function createPool(): Pool {
  const rawUrl =
    process.env.DATABASE_URL ||
    "postgresql://snack:snack_dev_password@localhost:5432/snack_traiteur";

  const useSsl =
    rawUrl.includes("neon.tech") || rawUrl.includes("sslmode=require");

  // Nettoyer sslmode pour éviter les conflits avec l'option ssl explicite de pg (Neon / serverless)
  let connectionString = rawUrl;
  if (useSsl) {
    try {
      const parsed = new URL(rawUrl);
      parsed.searchParams.delete("sslmode");
      parsed.searchParams.delete("channel_binding");
      connectionString = parsed.toString();
    } catch {
      connectionString = rawUrl;
    }
  }

  return new Pool({
    connectionString,
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    max: 10,
  });
}

/** Retourne le pool PostgreSQL partagé, en l'initialisant au premier appel. */
export function getPool(): Pool {
  if (!global.__snackPool) {
    global.__snackPool = createPool();
  }
  return global.__snackPool;
}

/**
 * Crée les tables métier si elles n'existent pas encore et insère les données de départ :
 * - `allergenes` : référentiel des allergènes déclarés sur les fiches repas ;
 * - `plats` : plats du jour (aucun stock numérique, uniquement `actif` et `disponible`) ;
 * - `plat_allergenes` : table d'association N-N entre plats et allergènes ;
 * - `commandes` / `commande_lignes` : réservations clients avec consentement RGPD ;
 * - `gerants` : comptes d'administration pour M. PAYET.
 */
async function initSchemaAndSeed(): Promise<void> {
  const pool = getPool();

  await pool.query(`
    -- Référentiel des allergènes (extensible depuis la vue 4A)
    CREATE TABLE IF NOT EXISTS allergenes (
      id SERIAL PRIMARY KEY,
      nom VARCHAR(80) NOT NULL UNIQUE
    );

    -- Fiches repas du jour (sans gestion de stock numérique : booléens actif / disponible)
    CREATE TABLE IF NOT EXISTS plats (
      id SERIAL PRIMARY KEY,
      nom VARCHAR(140) NOT NULL,
      prix_cents INTEGER NOT NULL CHECK (prix_cents > 0),
      description TEXT,
      photo_url TEXT,
      actif BOOLEAN NOT NULL DEFAULT TRUE,
      disponible BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Association N-N entre plats et allergènes (suppression en cascade)
    CREATE TABLE IF NOT EXISTS plat_allergenes (
      plat_id INTEGER NOT NULL REFERENCES plats(id) ON DELETE CASCADE,
      allergene_id INTEGER NOT NULL REFERENCES allergenes(id) ON DELETE CASCADE,
      PRIMARY KEY (plat_id, allergene_id)
    );

    -- Commandes clients (validation simple : 'en_attente' -> 'validee')
    CREATE TABLE IF NOT EXISTS commandes (
      id SERIAL PRIMARY KEY,
      nom_client VARCHAR(120) NOT NULL,
      telephone_client VARCHAR(30) NOT NULL,
      consentement_rgpd BOOLEAN NOT NULL DEFAULT FALSE,
      statut VARCHAR(20) NOT NULL DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'validee')),
      total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Lignes figées d'une commande (nom et prix copiés au moment de la réservation)
    CREATE TABLE IF NOT EXISTS commande_lignes (
      id SERIAL PRIMARY KEY,
      commande_id INTEGER NOT NULL REFERENCES commandes(id) ON DELETE CASCADE,
      plat_id INTEGER REFERENCES plats(id) ON DELETE SET NULL,
      nom_plat VARCHAR(140) NOT NULL,
      quantite INTEGER NOT NULL CHECK (quantite > 0),
      prix_unitaire_cents INTEGER NOT NULL CHECK (prix_unitaire_cents > 0)
    );

    -- Comptes gérants (mot de passe haché avec scrypt)
    CREATE TABLE IF NOT EXISTS gerants (
      id SERIAL PRIMARY KEY,
      identifiant VARCHAR(80) NOT NULL UNIQUE,
      mot_de_passe_hash TEXT NOT NULL
    );
  `);

  const baseAllergenes = ["Poisson", "Gluten", "Soja", "Arachide", "Lait", "Crustacés", "Sésame"];
  for (const nom of baseAllergenes) {
    await pool.query(
      "INSERT INTO allergenes (nom) VALUES ($1) ON CONFLICT (nom) DO NOTHING",
      [nom],
    );
  }

  const { rows: gerantCount } = await pool.query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM gerants",
  );
  if (Number(gerantCount[0]?.count ?? 0) === 0) {
    const username = process.env.ADMIN_USERNAME || "payet";
    const password = process.env.ADMIN_PASSWORD || "snackpayet";
    await pool.query(
      "INSERT INTO gerants (identifiant, mot_de_passe_hash) VALUES ($1, $2) ON CONFLICT (identifiant) DO NOTHING",
      [username, hashPassword(password)],
    );
  }

  const defaultPlatPhotos = [
    { nom: "Rougaille saucisse", photo_url: "/images/plats/rougaille-saucisse.jpg" },
    { nom: "Riz frit poulet caramélisé", photo_url: "/images/plats/riz-frit-poulet-caramelise.jpg" },
    { nom: "Poisson capitaine frit", photo_url: "/images/plats/poisson-capitaine-frit.jpg" },
    { nom: "Cari porc", photo_url: "/images/plats/cari-porc.jpg" },
    { nom: "brède manioc coco", photo_url: "/images/plats/brede-manioc-coco.jpg" },
  ];

  const { rows: platCount } = await pool.query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM plats",
  );
  if (Number(platCount[0]?.count ?? 0) === 0) {
    const seedPlats = [
      {
        nom: "Rougaille saucisse",
        prix_cents: 800,
        description: "Riz blanc, grains, rougaille saucisse maison",
        photo_url: "/images/plats/rougaille-saucisse.jpg",
        actif: true,
        disponible: true,
        allergenes: [] as string[],
      },
      {
        nom: "Riz frit poulet caramélisé",
        prix_cents: 850,
        description: "Riz sauté aux légumes et poulet caramélisé",
        photo_url: "/images/plats/riz-frit-poulet-caramelise.jpg",
        actif: true,
        disponible: true,
        allergenes: ["Soja", "Sésame"],
      },
      {
        nom: "Poisson capitaine frit",
        prix_cents: 900,
        description: "Riz brède et poisson capitaine frit (repas spécial poisson)",
        photo_url: "/images/plats/poisson-capitaine-frit.jpg",
        actif: true,
        disponible: true,
        allergenes: ["Poisson"],
      },
      {
        nom: "Cari porc",
        prix_cents: 850,
        description: "Riz blanc, grains, cari porc traditionnel",
        photo_url: "/images/plats/cari-porc.jpg",
        actif: true,
        disponible: false,
        allergenes: [] as string[],
      },
    ];

    for (const item of seedPlats) {
      const { rows } = await pool.query<{ id: number }>(
        `INSERT INTO plats (nom, prix_cents, description, photo_url, actif, disponible)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [
          item.nom,
          item.prix_cents,
          item.description,
          item.photo_url,
          item.actif,
          item.disponible,
        ],
      );
      const platId = rows[0].id;
      for (const alg of item.allergenes) {
        await pool.query(
          `INSERT INTO plat_allergenes (plat_id, allergene_id)
           SELECT $1, id FROM allergenes WHERE nom = $2
           ON CONFLICT DO NOTHING`,
          [platId, alg],
        );
      }
    }
  }

  // Associe les photos locales par défaut aux plats existants sans écraser une photo personnalisée
  for (const item of defaultPlatPhotos) {
    await pool.query(
      `UPDATE plats
       SET photo_url = $2
       WHERE LOWER(nom) = LOWER($1)
         AND (photo_url IS NULL OR photo_url = '')`,
      [item.nom, item.photo_url],
    );
  }
}

/** Garantit que le schéma PostgreSQL et les données initiales sont prêts avant toute requête. */
export async function ensureDbReady(): Promise<Pool> {
  if (!global.__snackSchemaReady) {
    global.__snackSchemaReady = initSchemaAndSeed().catch((err) => {
      global.__snackSchemaReady = undefined;
      throw err;
    });
  }
  await global.__snackSchemaReady;
  return getPool();
}
