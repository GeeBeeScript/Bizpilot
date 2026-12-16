import TeamPageComp from "@/app/components/pagecomponents/TeamPageComp";
import type { DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { rolePermissions } from "@/lib/mock/organization";
import { listActivity } from "@/server/dal/activity";
import { listTeam } from "@/server/dal/team";
import { listProjects } from "@/server/dal/project";
import { listTasks } from "@/server/dal/tasks";

export const metadata = { title: "Team" };

const TeamPage = async ({ searchParams }: PageProps<"/u/team">) => {
  const { state } = await searchParams;
  const [members, projects, tasks, activity] = await Promise.all([
    listTeam(),
    listProjects(),
    listTasks(),
    listActivity({ take: 100 }),
  ]);
  return (
    <TeamPageComp
      members={members}
      projects={projects}
      tasks={tasks}
      activity={activity}
      permissions={rolePermissions}
      demo={state as DemoState}
    />
  );
};

export default TeamPage;
