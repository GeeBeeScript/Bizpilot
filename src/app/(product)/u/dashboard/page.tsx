import DashboardPageComp, {
  type DemoState,
} from "@/app/components/pagecomponents/DashboardPageComp";
import { documents } from "@/lib/mock/workspace";
import { kpis } from "@/lib/mock/activity";
import { getDashboard } from "@/server/dal/dashboard";
import React from "react";

export const metadata = { title: "Dashboard" };

const DashboardPage = async ({ searchParams }: PageProps<"/u/dashboard">) => {
  const { state } = await searchParams;
  const dashboard = await getDashboard();
  const data = {
    ...dashboard,
    // C5: the AI business brief
    brief: null,
    // C3: real documents
    documents: documents.slice(0, 5),
  };
  // ?state=empty previews a brand-new workspace
  const empty =
    state === "empty"
      ? {
          ...data,
          kpis: kpis.map((k) => ({
            ...k,
            value: k.id === "revenue" ? "$0" : k.id === "ai" ? "0%" : "0",
            delta: "No data yet",
            trend: "flat" as const,
            sentiment: "neutral" as const,
          })),
          attention: [],
          brief: null,
          projects: [],
          myTasks: [],
          deadlines: [],
          clientActivity: [],
          teamActivity: [],
          documents: [],
          automation: {
            active: 0,
            failedRuns: 0,
            awaitingRetry: 0,
            lastSuccess: new Date().toISOString(),
            recent: [],
          },
        }
      : data;
  return <DashboardPageComp data={empty} demo={state as DemoState} />;
};

export default DashboardPage;
