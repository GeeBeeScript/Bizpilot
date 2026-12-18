import { cookies } from "next/headers";
import AppShell from "@/app/components/shell/AppShell";
import DemoBadge from "@/app/components/demo/DemoBadge";
import { SIDEBAR_COOKIE } from "@/lib/constants";
import { demoOptions, demoViewer } from "./data";

export const metadata = {
  title: { default: "Demo", template: "%s · BizPilot demo" },
  // Sample data: keep it out of search results
  robots: { index: false, follow: true },
};

/**
 * Public demo workspace: the real product shell and pages (/u) with sample data.
 * Links stay inside /demo (AppLink) and saves never reach the server (components/demo/actions).
 */
const DemoLayout = async ({ children }: { children: React.ReactNode }) => {
  const sidebar = (await cookies()).get(SIDEBAR_COOKIE)?.value;
  return (
    <>
      <AppShell viewer={demoViewer} options={demoOptions} defaultSidebarOpen={sidebar !== "collapsed"}>
        {children}
      </AppShell>
      <DemoBadge />
    </>
  );
};

export default DemoLayout;
