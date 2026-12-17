"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { ArrowRight, BellRing, X } from "lucide-react";
import {
  getBrowserNotificationPermission,
  playNewOrderChime,
  readSoundPreference,
  requestBrowserNotificationPermission,
  showBrowserOrderNotification,
  unlockOrderAudio,
  writeSoundPreference,
} from "@/lib/admin-notifications";
import { formatEuro, formatHeure } from "@/lib/format";
import type { PendingCommandeSummary } from "@/types/snack";

const POLL_INTERVAL_MS = 5_000;
const DEFAULT_ADMIN_TITLE = "Snack Ti' Payet — Admin";

interface AdminOrdersContextValue {
  pending: PendingCommandeSummary[];
  pendingCount: number;
  pendingSignature: string;
  soundEnabled: boolean;
  toggleSound: () => Promise<void>;
  browserPermission: NotificationPermission | "unsupported";
  requestBrowserPermission: () => Promise<void>;
  syncPendingNow: () => Promise<void>;
}

const AdminOrdersContext = createContext<AdminOrdersContextValue | null>(null);

/** Hook sécurisé permettant aux composants `/admin/**` de lire l'état live des commandes. */
export function useAdminOrders(): AdminOrdersContextValue | null {
  return useContext(AdminOrdersContext);
}

interface AdminOrdersProviderProps {
  initialPending: PendingCommandeSummary[];
  children: ReactNode;
}

/**
 * Fournisseur global de surveillance temps réel des commandes pour tout l'espace gérant.
 * Interroge `/api/admin/commandes/notifications` toutes les 5 s et déclenche :
 * - une alerte visuelle (toast cliquable) ;
 * - un carillon sonore (si activé) ;
 * - une notification navigateur (si autorisée) ;
 * - la mise à jour du titre d'onglet et du badge `Commandes (N)`.
 */
export function AdminOrdersProvider({
  initialPending,
  children,
}: AdminOrdersProviderProps) {
  const [pending, setPending] =
    useState<PendingCommandeSummary[]>(initialPending);
  const [alerts, setAlerts] = useState<PendingCommandeSummary[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [browserPermission, setBrowserPermission] = useState<
    NotificationPermission | "unsupported"
  >("unsupported");

  const knownIdsRef = useRef<Set<number>>(
    new Set(initialPending.map((item) => item.id)),
  );
  const soundEnabledRef = useRef<boolean>(true);
  const sessionExpiredRef = useRef<boolean>(false);

  // Hydrate les préférences navigateur côté client uniquement
  useEffect(() => {
    const savedSound = readSoundPreference();
    setSoundEnabled(savedSound);
    soundEnabledRef.current = savedSound;
    setBrowserPermission(getBrowserNotificationPermission());

    // Débloque l'audio dès le premier clic/toucher dans l'espace gérant
    const handleFirstGesture = () => {
      if (soundEnabledRef.current) {
        void unlockOrderAudio();
      }
      window.removeEventListener("pointerdown", handleFirstGesture);
    };
    window.addEventListener("pointerdown", handleFirstGesture, {
      passive: true,
    });
    return () => window.removeEventListener("pointerdown", handleFirstGesture);
  }, []);

  // Met à jour le titre de l'onglet selon le nombre de commandes en attente
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.title =
      pending.length > 0
        ? `(${pending.length}) Nouvelle commande — Snack Ti' Payet`
        : DEFAULT_ADMIN_TITLE;

    return () => {
      document.title = DEFAULT_ADMIN_TITLE;
    };
  }, [pending.length]);

  const syncPendingNow = useCallback(async () => {
    if (sessionExpiredRef.current) return;
    try {
      const res = await fetch("/api/admin/commandes/notifications", {
        cache: "no-store",
      });
      if (res.status === 401) {
        sessionExpiredRef.current = true;
        return;
      }
      if (!res.ok) return;

      const data = (await res.json()) as {
        pending?: PendingCommandeSummary[];
      };
      const nextPending = Array.isArray(data.pending) ? data.pending : [];
      const nextIds = new Set(nextPending.map((item) => item.id));
      const newOrders = nextPending.filter(
        (item) => !knownIdsRef.current.has(item.id),
      );

      knownIdsRef.current = nextIds;
      setPending(nextPending);

      // Retire automatiquement les toasts des commandes déjà traitées
      setAlerts((prev) => {
        const stillPendingAlerts = prev.filter((item) => nextIds.has(item.id));
        if (newOrders.length === 0) {
          return stillPendingAlerts;
        }
        const existingAlertIds = new Set(stillPendingAlerts.map((a) => a.id));
        const toAdd = newOrders.filter((o) => !existingAlertIds.has(o.id));
        return [...toAdd, ...stillPendingAlerts].slice(0, 3);
      });

      if (newOrders.length > 0) {
        if (soundEnabledRef.current) {
          void playNewOrderChime();
        }
        showBrowserOrderNotification(newOrders);
      }
    } catch {
      // Erreur réseau passagère ignorée jusqu'au prochain cycle
    }
  }, []);

  // Boucle de polling toutes les 5 s + synchronisation immédiate au retour sur l'onglet
  useEffect(() => {
    const interval = setInterval(() => {
      void syncPendingNow();
    }, POLL_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void syncPendingNow();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [syncPendingNow]);

  const toggleSound = useCallback(async () => {
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    setSoundEnabled(next);
    writeSoundPreference(next);

    if (next) {
      await unlockOrderAudio();
      await playNewOrderChime();
    }
  }, []);

  const requestBrowserPermission = useCallback(async () => {
    const permission = await requestBrowserNotificationPermission();
    setBrowserPermission(permission);
  }, []);

  function dismissAlert(id: number) {
    setAlerts((prev) => prev.filter((item) => item.id !== id));
  }

  const pendingSignature = useMemo(
    () => pending.map((item) => item.id).join(","),
    [pending],
  );

  const contextValue = useMemo<AdminOrdersContextValue>(
    () => ({
      pending,
      pendingCount: pending.length,
      pendingSignature,
      soundEnabled,
      toggleSound,
      browserPermission,
      requestBrowserPermission,
      syncPendingNow,
    }),
    [
      pending,
      pendingSignature,
      soundEnabled,
      toggleSound,
      browserPermission,
      requestBrowserPermission,
      syncPendingNow,
    ],
  );

  return (
    <AdminOrdersContext.Provider value={contextValue}>
      {children}

      {/* --- Alertes visuelles flottantes de nouvelles commandes --- */}
      {alerts.length > 0 && (
        <aside
          aria-live="polite"
          aria-label="Notifications de nouvelles commandes"
          className="fixed inset-x-4 top-4 z-50 space-y-2 sm:left-auto sm:right-4 sm:w-96"
        >
          {alerts.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border-2 border-[#C2410C] bg-[#FFFBEB] p-3.5 shadow-xl"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C2410C] text-white">
                    <BellRing className="h-4 w-4 animate-bounce" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wide text-[#9A3412]">
                      Nouvelle commande #{order.id}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-stone-900">
                      {order.nom_client} • {formatEuro(order.total_cents)}
                    </p>
                    <p className="text-xs text-stone-600">
                      {order.nb_articles} barquette(s) à{" "}
                      {formatHeure(order.created_at)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => dismissAlert(order.id)}
                  aria-label={`Fermer l'alerte commande #${order.id}`}
                  className="rounded-lg p-1 text-stone-500 transition hover:bg-amber-200/60 hover:text-stone-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-2.5 flex justify-end">
                <Link
                  href="/admin/commandes"
                  onClick={() => dismissAlert(order.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#134E4A] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#0F3F3C]"
                >
                  Voir et valider
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </aside>
      )}
    </AdminOrdersContext.Provider>
  );
}
