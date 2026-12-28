import { PortalProject } from "@/app/components/pagecomponents/PortalPages";
import { getPortalProject, getPortalViewer, listPortalDocuments } from "@/server/dal/portal";

export async function generateMetadata({
  params,
}: PageProps<"/portal/projects/[projectId]">) {
  const { projectId } = await params;
  return { title: (await getPortalProject(projectId)).name };
}

/** Only projects shared with this client contact are reachable (getPortalProject 404s otherwise) */
const Page = async ({ params }: PageProps<"/portal/projects/[projectId]">) => {
  const { projectId } = await params;
  const [project, docs, { person }] = await Promise.all([
    getPortalProject(projectId),
    listPortalDocuments(projectId),
    getPortalViewer(),
  ]);
  // No messages table yet
  return <PortalProject project={project} docs={docs} messages={[]} viewer={person} />;
};

export default Page;
