import { notFound } from "next/navigation";
import ProjectWorkspaceComp from "@/app/components/pagecomponents/ProjectWorkspaceComp";
import * as W from "@/lib/mock/workspace";
import * as A from "@/lib/mock/activity";
import { one, type SP } from "../../data";

type Props = { params: Promise<{ projectId: string }>; searchParams: SP };

export async function generateMetadata({ params }: Props) {
  return { title: W.getProject((await params).projectId)?.name ?? "Project" };
}

const DemoProject = async ({ params, searchParams }: Props) => {
  const [{ projectId }, sp] = await Promise.all([params, searchParams]);
  const project = W.getProject(projectId);
  if (!project) notFound();
  const client = W.getClient(project.client.id) ?? W.clients[0];
  return (
    <ProjectWorkspaceComp
      initialTab={one(sp.tab)}
      data={{
        project,
        client,
        tasks: W.tasksForProject(project.id),
        documents: W.documentsForProject(project.name),
        activity: A.projectActivity,
      }}
    />
  );
};

export default DemoProject;
