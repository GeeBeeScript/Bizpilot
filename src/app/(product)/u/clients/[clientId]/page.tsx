import { notFound } from "next/navigation";
import ClientWorkspaceComp from "@/app/components/pagecomponents/ClientWorkspaceComp";
import { documentsForClient } from "@/lib/mock/workspace";
import { getClient } from "@/server/dal/clients";
import { listProjects } from "@/server/dal/project";
import { listTasks } from "@/server/dal/tasks";
import { listActivity } from "@/server/dal/activity";
import { clientInsights } from "@/server/dal/dashboard";
import { getViewer } from "@/server/dal/viewer";

export async function generateMetadata({
  params,
}: PageProps<"/u/clients/[clientId]">) {
  const { clientId } = await params;
  const client = await getClient(clientId)
  return { title: client?.name ?? "Client" };
}

const ClientPage = async ({
  params,
  searchParams,
}: PageProps<"/u/clients/[clientId]">) => {
  const { clientId } = await params;
  const { tab } = await searchParams;
  const client = await getClient(clientId);
  const [projects, tasks, activity, viewer] = await Promise.all([
    listProjects(client.id),
    listTasks(undefined, undefined, client.id),
    listActivity({ clientId: client.id }),
    getViewer(),
  ]);
  const { issues, deadlines } = clientInsights(projects, tasks, {
    id: viewer.user.id,
    name: viewer.user.name,
    initials: viewer.user.initials,
  });

  const data = {
    client,
    projects,
    tasks,
    // C3: documents come from storage
    documents: documentsForClient(client.name),
    activity,
    issues,
    deadlines,
  };
  // ?state=empty previews a newly added client with nothing yet
  const { state } = await searchParams;
  const view =
    state === "empty"
      ? {
          ...data,
          client: {
            ...client,
            contacts: [],
            tags: [],
            activeProjects: 0,
            completedProjects: 0,
            openTasks: 0,
            pendingApprovals: 0,
            summary: `${client.name} was added recently. A relationship summary appears once there is project activity.`,
          },
          projects: [],
          tasks: [],
          documents: [],
          activity: [],
          issues: [],
          deadlines: [],
        }
      : data;
  return (
    <ClientWorkspaceComp data={view} initialTab={tab as string | undefined} />
  );
};

export default ClientPage;
