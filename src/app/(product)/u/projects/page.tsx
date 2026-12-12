import ProjectsPageComp from "@/app/components/pagecomponents/ProjectsPageComp";
import type { DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { listProjects } from "@/server/dal/project";

export const metadata = { title: "Projects" };

const ProjectsPage = async ({ searchParams }: PageProps<"/u/projects">) => {
  const { state } = await searchParams;
  const projects = await listProjects()
  return (
    <ProjectsPageComp projects={projects} demo={state as DemoState | "empty"} />
  );
};

export default ProjectsPage;
