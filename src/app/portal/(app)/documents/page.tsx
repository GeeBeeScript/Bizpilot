import { PortalDocuments } from "@/app/components/pagecomponents/PortalPages";
import { listPortalDocuments } from "@/server/dal/portal";

export const metadata = { title: "Documents" };

const Page = async () => <PortalDocuments docs={await listPortalDocuments()} />;

export default Page;
