/**
 * Utilitaires navigateur pour les notifications gérant en temps réel :
 * - sonnerie synthétisée via Web Audio API (sans fichier audio externe) ;
 * - notifications système via l'API Web `Notification` ;
 * - persistance de la préférence sonore dans `localStorage`.
 */
import { formatEuro } from "@/lib/format";
import type { PendingCommandeSummary } from "@/types/snack";

const SOUND_STORAGE_KEY = "snack_payet_admin_sound";

type AudioContextCtor = typeof AudioContext;

let sharedAudioContext: AudioContext | null = null;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

function ensureAudioContext(): AudioContext | null {
  const Ctor = getAudioContextCtor();
  if (!Ctor) return null;
  if (!sharedAudioContext) {
    sharedAudioContext = new Ctor();
  }
  return sharedAudioContext;
}

/** Débloque l'AudioContext dès une interaction utilisateur (exigence navigateurs mobiles). */
export async function unlockOrderAudio(): Promise<boolean> {
  try {
    const ctx = ensureAudioContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    return ctx.state === "running";
  } catch {
    return false;
  }
}

/** Joue un carillon discret à deux notes pour prévenir M. PAYET d'une nouvelle commande. */
export async function playNewOrderChime(): Promise<void> {
  try {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    const now = ctx.currentTime;
    const notes = [
      { freq: 783.99, start: 0, duration: 0.16 }, // Sol5
      { freq: 1046.5, start: 0.17, duration: 0.28 }, // Do6
      { freq: 783.99, start: 0.52, duration: 0.16 },
      { freq: 1046.5, start: 0.69, duration: 0.34 },
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.18, now + note.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + note.start + note.duration,
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.duration + 0.02);
    }
  } catch {
    // Ignore silencieusement si le navigateur bloque l'audio avant interaction
  }
}

/** Lit la préférence de sonnerie gérant (activée par défaut). */
export function readSoundPreference(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(SOUND_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

/** Enregistre la préférence de sonnerie gérant. */
export function writeSoundPreference(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Ignore les erreurs de stockage privé
  }
}

/** Retourne l'état actuel des notifications navigateur, ou `"unsupported"`. */
export function getBrowserNotificationPermission():
  | NotificationPermission
  | "unsupported" {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}

/** Demande l'autorisation d'afficher des notifications navigateur au gérant. */
export async function requestBrowserNotificationPermission(): Promise<
  NotificationPermission | "unsupported"
> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

/**
 * Déclenche une notification système du navigateur lorsqu'une ou plusieurs
 * nouvelles commandes clients viennent d'être validées.
 */
export function showBrowserOrderNotification(
  newOrders: PendingCommandeSummary[],
): void {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    Notification.permission !== "granted" ||
    newOrders.length === 0
  ) {
    return;
  }

  const latest = newOrders[0];
  const title =
    newOrders.length === 1
      ? `Nouvelle commande #${latest.id} — Snack Ti' Payet`
      : `${newOrders.length} nouvelles commandes — Snack Ti' Payet`;

  const body =
    newOrders.length === 1
      ? `${latest.nom_client} • ${latest.nb_articles} barquette(s) • ${formatEuro(latest.total_cents)}`
      : `Dernière commande : #${latest.id} (${latest.nom_client}) — ${formatEuro(latest.total_cents)}`;

  try {
    const notification = new Notification(title, {
      body,
      icon: "/images/logo-snack-payet.svg",
      tag: `snack-payet-order-${latest.id}`,
    });

    notification.onclick = () => {
      window.focus();
      window.location.href = "/admin/commandes";
      notification.close();
    };
  } catch {
    // Certains environnements mobiles sans Service Worker refusent `new Notification(...)`
  }
}
