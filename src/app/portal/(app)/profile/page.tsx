import { PortalProfile } from "@/app/components/pagecomponents/PortalPages";
import { getPortalViewer } from "@/server/dal/portal";

export const metadata = { title: "Profile" };

const Page = async () => {
  const { person, client } = await getPortalViewer();
  return <PortalProfile viewer={person} company={client.name} />;
};

export default Page;
