import DocumentsPageComp from "@/app/components/pagecomponents/DocumentsPageComp";
import type { DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { listDocuments } from "@/server/dal/document";

export const metadata = { title: "Documents" };

const DocumentsPage = async ({ searchParams }: PageProps<"/u/documents">) => {
  const { state } = await searchParams;
  const documents = await listDocuments();
  return <DocumentsPageComp documents={documents} demo={state as DemoState} />;
};

export default DocumentsPage;
