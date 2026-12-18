import SettingsPageComp from "@/app/components/pagecomponents/SettingsPageComp";
import { integrations, rolePermissions, securityEvents, sessions, usage } from "@/lib/mock/organization";
import { one, type SP } from "../data";

export const metadata = { title: "Settings" };

const DemoSettings = async ({ searchParams }: { searchParams: SP }) => {
  const tab = one((await searchParams).tab);
  const ai = usage.find((u) => u.id === "ai")!;
  return (
    <SettingsPageComp
      key={tab ?? "general"}
      initialSection={tab}
      permissions={rolePermissions}
      sessions={sessions}
      events={securityEvents}
      integrations={integrations}
      credits={{ used: ai.used, limit: ai.limit, resetsAt: ai.resetsAt }}
    />
  );
};

export default DemoSettings;
