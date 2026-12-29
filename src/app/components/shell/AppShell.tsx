"use client";

import { SidebarProvider } from "@/context/sidebarContext";
import { BreadcrumbProvider } from "@/context/breadcrumbContext";
import { QuickCreateProvider } from "@/context/quickCreateContext";
import { ShellVariantProvider } from "@/context/shellContext";
import { areaFor, type ShellVariant } from "./nav";
import { usePathname } from "@/app/components/shell/AppLink";
import "../marketing/art.css";
import AppSidebar from "./AppSidebar";
import TopBar from "./TopBar";
import MobileNav from "./MobileNav";
import KeyboardInset from "./KeyboardInset";
import { QuickCreateHost } from "./QuickCreate";
import { Viewer } from "@/types";
import { ViewerProvider } from "@/context/viewerContext";
import { OrgOptionsProvider, type OrgOptions } from "@/context/orgOptionsContext";

const NO_OPTIONS: OrgOptions = { clients: [], projects: [], members: [] };

/**
 * Authenticated app shell (§3.11, §4).
 * The viewport never scrolls; only <main id="content"> does. The sidebar and top bar
 * therefore stay fixed, and the glass top bar sits over the content scrolling beneath it.
 */
/** The scrolling content region. data-area colours everything inside by the current section. */
const Content = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  return (
    <main
      id="content"
      data-area={areaFor(pathname)}
      className="h-full overflow-y-auto overscroll-contain pt-(--topbar-h) scrollbar-thin [scroll-padding-top:calc(var(--topbar-h)+1rem)] max-md:pb-16 max-md:keyboard:pb-0"
    >
      {/* Re-keyed per route so each page eases in */}
      <div key={pathname} className="mg-page-in">
        {children}
      </div>
    </main>
  );
};

const AppShell = ({ children, defaultSidebarOpen, variant = "app", viewer, options = NO_OPTIONS }: { children: React.ReactNode; defaultSidebarOpen: boolean; variant?: ShellVariant, viewer: Viewer; options?: OrgOptions }) => (
  <ViewerProvider value={viewer}>
  <OrgOptionsProvider value={options}>
  <ShellVariantProvider variant={variant}>
  <SidebarProvider defaultOpen={defaultSidebarOpen}>
    <BreadcrumbProvider>
      <QuickCreateProvider>
        {/* --app-h: the visible height while the phone keyboard is open (see KeyboardInset) */}
        <div className="app-canvas mk-art flex h-[var(--app-h,100dvh)] w-full overflow-hidden">
          <AppSidebar />
          <div className="relative flex min-w-0 flex-1 flex-col">
            <TopBar />
            <Content>{children}</Content>
          </div>
        </div>
        <MobileNav />
        <KeyboardInset />
        <QuickCreateHost />
      </QuickCreateProvider>
    </BreadcrumbProvider>
  </SidebarProvider>
  </ShellVariantProvider>
  </OrgOptionsProvider>
  </ViewerProvider>
);

export default AppShell;
