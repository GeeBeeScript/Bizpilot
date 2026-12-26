import { notFound } from "next/navigation";
import DocumentViewerComp from "@/app/components/pagecomponents/DocumentViewerComp";
import { getDocument } from "@/server/dal/document";

export async function generateMetadata({
  params,
}: PageProps<"/u/documents/[documentId]">) {
  const { documentId } = await params;
  return { title: (await getDocument(documentId))?.name ?? "Document" };
}

const DocumentPage = async ({
  params,
}: PageProps<"/u/documents/[documentId]">) => {
  const { documentId } = await params;
  const found = await getDocument(documentId);
  if (!found) notFound();
  const { clientId, projectId, ...doc } = found;
  return (
    <DocumentViewerComp
      live
      doc={doc}
      // No pages/versions/activity tables yet: the live viewer shows the stored file,
      // one version (the upload) and no per-document activity
      pages={[]}
      versions={[
        {
          version: 1,
          uploadedBy: doc.uploadedBy,
          uploadedAt: doc.uploadedAt,
          status: doc.status,
          note: "Original upload",
        },
      ]}
      activity={[]}
      projectId={projectId}
      clientId={clientId}
    />
  );
};

export default DocumentPage;
