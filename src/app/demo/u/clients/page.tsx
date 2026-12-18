import ClientsPageComp from "@/app/components/pagecomponents/ClientsPageComp";
import type { DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { clients } from "@/lib/mock/workspace";
import { one, type SP } from "../data";

export const metadata = { title: "Clients" };

const DemoClients = async ({ searchParams }: { searchParams: SP }) => {
  const sp = await searchParams;
  // ?health= / ?status= pre-apply filters (Reports drill-downs), as in /u/clients
  const initialFilters = Object.fromEntries(
    Object.entries({ health: one(sp.health), status: one(sp.status) })
      .filter(([, v]) => v)
      .map(([k, v]) => [k, [v as string]]),
  );
  return <ClientsPageComp clients={clients} demo={one(sp.state) as DemoState | "empty"} initialFilters={initialFilters} />;
};

export default DemoClients;
