import { cookies } from "next/headers";
import AppShell from "@/app/components/shell/AppShell";
import { SIDEBAR_COOKIE } from "@/lib/constants";
import React from "react";
import { getViewer } from "@/server/dal/viewer";
import { listClients } from "@/server/dal/clients";
import { listMembers } from "@/server/dal/memberships";
import { listProjectOptions } from "@/server/dal/project";

const ProductLayout = async ({ children }: { children: React.ReactNode }) => {
  // Read the persisted sidebar preference on the server so there's no layout jump.
  // Clients, projects and members feed the pickers in the global create/edit drawers.
  const [cookieStore, viewer, clients, projects, members] = await Promise.all([
    cookies(),
    getViewer(),
    listClients(),
    listProjectOptions(),
    listMembers(),
  ]);
  const sidebar = cookieStore.get(SIDEBAR_COOKIE)?.value;
  const options = {
    clients: clients.map(({ id, name, initials, tone }) => ({ id, name, initials, tone })),
    projects: projects.map((p) => ({ id: p.id, name: p.name, clientName: p.client.name })),
    members,
  };
  return (
    <AppShell viewer={viewer} options={options} defaultSidebarOpen={sidebar !== "collapsed"}>
      {children}
    </AppShell>
  );
};

export default ProductLayout;
