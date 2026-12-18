import DashboardPageComp, { type DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { currentUser } from "@/lib/mock/people";
import * as W from "@/lib/mock/workspace";
import * as A from "@/lib/mock/activity";
import { businessBrief } from "@/lib/mock/ai";
import { one, type SP } from "../data";

export const metadata = { title: "Dashboard" };

const DemoDashboard = async ({ searchParams }: { searchParams: SP }) => {
  const state = one((await searchParams).state);
  return (
    <DashboardPageComp
      demo={state as DemoState}
      data={{
        user: currentUser,
        kpis: A.kpis,
        attention: A.attentionItems,
        brief: businessBrief,
        projects: W.projects,
        myTasks: W.tasksForUser(currentUser.id),
        deadlines: A.deadlines,
        clientActivity: A.clientActivity,
        clients: W.clients.map(({ id, name, initials, tone }) => ({ id, name, initials, tone })),
        teamActivity: A.teamActivity,
        documents: W.documents.slice(0, 5),
        automation: A.automationSummary,
      }}
    />
  );
};

export default DemoDashboard;
