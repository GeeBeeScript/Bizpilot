import TasksPageComp from "@/app/components/pagecomponents/TasksPageComp";
import type { DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { listTasks } from "@/server/dal/tasks";
import { listProjects } from "@/server/dal/project";
import { getViewer } from "@/server/dal/viewer";

export const metadata = { title: "Tasks" };

const TasksPage = async ({ searchParams }: PageProps<"/u/tasks">) => {
  const { state } = await searchParams;
  // All org tasks: the page splits them into My / Team / All on the client
  const [viewer, tasks, projects] = await Promise.all([getViewer(), listTasks(), listProjects()]);
  const { id, name, initials, avatarUrl } = viewer.user;
  const myProjectIds = projects
    .filter((p) => p.team.some((m) => m.id === id) || p.manager?.id === id)
    .map((p) => p.id);
  return (
    <TasksPageComp
      tasks={tasks}
      me={{ id, name, initials, avatarUrl }}
      myProjectIds={myProjectIds}
      demo={state as DemoState}
    />
  );
};

export default TasksPage;
