/**
 * Gestion de l'authentification gérant (hachage scrypt + cookie HttpOnly signé HMAC-SHA256).
 * Garantit qu'aucune session non signée ou expirée ne puisse accéder à `/admin` ou `/api/admin/**`.
 */
import crypto from "node:crypto";
import { cookies } from "next/headers";

/** Nom du cookie HttpOnly portant la session signée du gérant. */
const COOKIE_NAME = "snack_payet_session";
/** Durée de validité d'une session gérant : 12 heures (service complet du jour). */
const SESSION_MAX_AGE_SEC = 60 * 60 * 12;

/** Récupère le secret HMAC utilisé pour signer les jetons de session. */
function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "dev-session-secret-a-changer-en-prod";
}

/**
 * Hache un mot de passe en clair avec `scrypt` et un sel aléatoire de 16 octets.
 * @returns Chaîne au format `selHex:hashHex`.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

/**
 * Vérifie un mot de passe par rapport au hash stocké en base en temps constant (`timingSafeEqual`)
 * pour éviter les attaques par canal auxiliaire.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

interface SessionPayload {
  userId: number;
  identifiant: string;
  exp: number;
}

/** Signe le payload base64url avec HMAC-SHA256. */
function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

/** Génère un jeton de session gérant autonome (`payloadB64.signature`). */
export function createSessionToken(userId: number, identifiant: string): string {
  const payload: SessionPayload = {
    userId,
    identifiant,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SEC,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

/** Valide la signature HMAC et la date d'expiration du jeton de session. */
export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

/** Lit et vérifie la session gérant active depuis les cookies de la requête Next.js. */
export async function getAdminSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/** Dépose le cookie de session gérant (HttpOnly, SameSite Lax, Secure en production). */
export async function setAdminSessionCookie(userId: number, identifiant: string): Promise<void> {
  const store = await cookies();
  const token = createSessionToken(userId, identifiant);
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

/** Supprime le cookie de session lors de la déconnexion du gérant. */
export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
