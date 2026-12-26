import { notFound } from "next/navigation";
import AutomationBuilderComp from "@/app/components/pagecomponents/AutomationBuilderComp";
import { getAutomation, listRuns } from "@/server/dal/automations";
import { getViewer } from "@/server/dal/viewer";
import { can } from "@/server/auth/permissions";
import type { Automation } from "@/types";

export async function generateMetadata({
  params,
}: PageProps<"/u/automations/[automationId]">) {
  const { automationId } = await params;
  if (automationId === "new") return { title: "New automation" };
  return { title: (await getAutomation(automationId))?.name ?? "Automation" };
}

/** `/u/automations/new` opens an empty builder; any other id loads that workflow */
const AutomationPage = async ({
  params,
}: PageProps<"/u/automations/[automationId]">) => {
  const { automationId } = await params;
  const viewer = await getViewer();
  const canManage = can(viewer.activeOrg.role, "automations:manage");

  if (automationId === "new") {
    if (!canManage) notFound();
    const { id, name, initials, avatarUrl } = viewer.user;
    const blank: Automation = {
      id: "new",
      name: "",
      description: "",
      active: false,
      triggerLabel: "",
      triggerType: "client",
      actionsSummary: [],
      createdBy: { id, name, initials, avatarUrl },
      successCount: 0,
      failureCount: 0,
      nodes: [],
      edges: [],
    };
    return <AutomationBuilderComp automation={blank} runs={[]} isNew />;
  }

  const [automation, runs] = await Promise.all([getAutomation(automationId), listRuns(automationId)]);
  if (!automation) notFound();
  return <AutomationBuilderComp automation={automation} runs={runs} canManage={canManage} />;
};

export default AutomationPage;
