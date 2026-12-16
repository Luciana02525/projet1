import { ClientMenu } from "@/components/ClientMenu";
import { listPlats } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const plats = await listPlats({ onlyActive: true });
  return <ClientMenu initialPlats={plats} />;
}
