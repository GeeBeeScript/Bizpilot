import AutomationsPageComp from "@/app/components/pagecomponents/AutomationsPageComp";
import type { DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { listAutomations, listRecentRuns } from "@/server/dal/automations";
import { getViewer } from "@/server/dal/viewer";
import { can } from "@/server/auth/permissions";

export const metadata = { title: "Automations" };

const AutomationsPage = async ({
  searchParams,
}: PageProps<"/u/automations">) => {
  const { state } = await searchParams;
  const [viewer, automations, runs] = await Promise.all([getViewer(), listAutomations(), listRecentRuns()]);
  return (
    <AutomationsPageComp
      automations={automations}
      runs={runs}
      canManage={can(viewer.activeOrg.role, "automations:manage")}
      demo={state as DemoState}
    />
  );
};

export default AutomationsPage;
