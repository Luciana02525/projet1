import { ClientMenu } from "@/components/ClientMenu";
import { listPlats } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Page d'accueil client (`/` — vues 1A Mobile, 1B Tablette, 1C PC).
 * Charge les plats actifs côté serveur pour un affichage instantané et à jour.
 */
export default async function HomePage() {
  const plats = await listPlats({ onlyActive: true });
  return <ClientMenu initialPlats={plats} />;
}
