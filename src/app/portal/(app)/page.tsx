import { PortalHome } from "@/app/components/pagecomponents/PortalPages";
import { getPortalViewer, listPortalDocuments, listPortalProjects } from "@/server/dal/portal";

const PortalHomePage = async () => {
  const [{ person }, projects, docs] = await Promise.all([
    getPortalViewer(),
    listPortalProjects(),
    listPortalDocuments(),
  ]);
  // Activity stays empty until there's a client-visible activity feed (internal entries must not leak)
  return <PortalHome viewer={person} projects={projects} activity={[]} docs={docs} />;
};

export default PortalHomePage;
