import ProjectsPageComp from "@/app/components/pagecomponents/ProjectsPageComp";
import type { DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { projects } from "@/lib/mock/workspace";
import { one, type SP } from "../data";

export const metadata = { title: "Projects" };

const DemoProjects = async ({ searchParams }: { searchParams: SP }) => (
  <ProjectsPageComp projects={projects} demo={one((await searchParams).state) as DemoState | "empty"} />
);

export default DemoProjects;
