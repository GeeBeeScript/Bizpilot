import TasksPageComp from "@/app/components/pagecomponents/TasksPageComp";
import type { DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { projects, tasks } from "@/lib/mock/workspace";
import { demoMe, one, type SP } from "../data";

export const metadata = { title: "Tasks" };

const DemoTasks = async ({ searchParams }: { searchParams: SP }) => {
  const myProjectIds = projects
    .filter((p) => p.team.some((m) => m.id === demoMe.id) || p.manager?.id === demoMe.id)
    .map((p) => p.id);
  return <TasksPageComp tasks={tasks} me={demoMe} myProjectIds={myProjectIds} demo={one((await searchParams).state) as DemoState} />;
};

export default DemoTasks;
