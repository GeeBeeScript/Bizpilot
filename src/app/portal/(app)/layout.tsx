import PortalShell from "@/app/components/portal/PortalShell";
import { PortalProvider } from "@/app/components/portal/PortalParts";
import { getPortalViewer } from "@/server/dal/portal";

export const metadata = {
  title: { default: "Client portal", template: "%s · Client portal" },
};

/** Restricted client-facing area (§25): the signed-in contact's own client only */
const PortalLayout = async ({ children }: { children: React.ReactNode }) => {
  const { person, client, provider } = await getPortalViewer();
  return (
    // Deliverable approvals have no table yet, so the list starts empty
    <PortalProvider initial={[]}>
      <PortalShell viewer={person} client={client} provider={provider} pending={0}>
        {children}
      </PortalShell>
    </PortalProvider>
  );
};

export default PortalLayout;
