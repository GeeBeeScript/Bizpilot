import ClientsPageComp from "@/app/components/pagecomponents/ClientsPageComp";
import type { DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { listClients } from "@/server/dal/clients";

export const metadata = { title: "Clients" };

const ClientsPage = async ({ searchParams }: PageProps<"/u/clients">) => {
  const { state, health, status } = await searchParams;
  const clients = await listClients()
  // ?health= / ?status= pre-apply filters (used by Reports drill-downs)
  const initialFilters = Object.fromEntries(
    Object.entries({ health, status })
      .filter(([, v]) => typeof v === "string")
      .map(([k, v]) => [k, [v as string]]),
  );
  return (
    <ClientsPageComp
      clients={clients}
      demo={state as DemoState | "empty"}
      initialFilters={initialFilters}
    />
  );
};

export default ClientsPage;
