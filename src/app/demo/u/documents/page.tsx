import DocumentsPageComp from "@/app/components/pagecomponents/DocumentsPageComp";
import type { DemoState } from "@/app/components/pagecomponents/DashboardPageComp";
import { documents } from "@/lib/mock/workspace";
import { one, type SP } from "../data";

export const metadata = { title: "Documents" };

const DemoDocuments = async ({ searchParams }: { searchParams: SP }) => (
  <DocumentsPageComp documents={documents} demo={one((await searchParams).state) as DemoState} />
);

export default DemoDocuments;
