import { notFound } from "next/navigation";
import ClientWorkspaceComp from "@/app/components/pagecomponents/ClientWorkspaceComp";
import * as W from "@/lib/mock/workspace";
import * as A from "@/lib/mock/activity";
import { one, type SP } from "../../data";

type Props = { params: Promise<{ clientId: string }>; searchParams: SP };

export async function generateMetadata({ params }: Props) {
  return { title: W.getClient((await params).clientId)?.name ?? "Client" };
}

const DemoClient = async ({ params, searchParams }: Props) => {
  const [{ clientId }, sp] = await Promise.all([params, searchParams]);
  const client = W.getClient(clientId);
  if (!client) notFound();
  return (
    <ClientWorkspaceComp
      initialTab={one(sp.tab)}
      data={{
        client,
        projects: W.projectsForClient(client.id),
        tasks: W.tasksForClient(client.name),
        documents: W.documentsForClient(client.name),
        activity: A.clientActivity,
        // This client's own issues and dates
        issues: A.attentionItems.filter((i) => i.context.includes(client.name)),
        deadlines: A.deadlines.filter((d) => d.clientName === client.name),
      }}
    />
  );
};

export default DemoClient;
