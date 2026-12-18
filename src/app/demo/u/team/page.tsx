import TeamPageComp from "@/app/components/pagecomponents/TeamPageComp";
import type { DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { projects, tasks } from "@/lib/mock/workspace";
import { teamActivity } from "@/lib/mock/activity";
import { rolePermissions, teamMembers } from "@/lib/mock/organization";
import { one, type SP } from "../data";

export const metadata = { title: "Team" };

const DemoTeam = async ({ searchParams }: { searchParams: SP }) => (
  <TeamPageComp
    members={teamMembers}
    projects={projects}
    tasks={tasks}
    activity={teamActivity}
    permissions={rolePermissions}
    demo={one((await searchParams).state) as DemoState}
  />
);

export default DemoTeam;
