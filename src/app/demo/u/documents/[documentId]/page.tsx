import { notFound } from "next/navigation";
import DocumentViewerComp from "@/app/components/pagecomponents/DocumentViewerComp";
import { clients, projects } from "@/lib/mock/workspace";
import { documentActivity, documentPages, documentVersions, getDocument } from "@/lib/mock/documents";

type Props = { params: Promise<{ documentId: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: getDocument((await params).documentId)?.name ?? "Document" };
}

const DemoDocument = async ({ params }: Props) => {
  const doc = getDocument((await params).documentId);
  if (!doc) notFound();
  return (
    <DocumentViewerComp
      doc={doc}
      pages={documentPages(doc.id)}
      versions={documentVersions(doc.id)}
      activity={documentActivity(doc.id)}
      projectId={projects.find((p) => p.name === doc.projectName)?.id}
      clientId={clients.find((c) => c.name === doc.clientName)?.id}
    />
  );
};

export default DemoDocument;
