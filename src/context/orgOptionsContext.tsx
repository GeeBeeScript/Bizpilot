"use client";

import { createContext, useContext } from "react";
import type { ClientRef, Person } from "@/types";

export type ProjectOption = { id: string; name: string; clientName: string };

/** Org-wide picker options (clients, projects, internal members), loaded once by the product layout */
export type OrgOptions = { clients: ClientRef[]; projects: ProjectOption[]; members: Person[] };

const OrgOptionsContext = createContext<OrgOptions>({ clients: [], projects: [], members: [] });

export const OrgOptionsProvider = ({
  value,
  children,
}: {
  value: OrgOptions;
  children: React.ReactNode;
}) => <OrgOptionsContext.Provider value={value}>{children}</OrgOptionsContext.Provider>;

export const useOrgOptions = () => useContext(OrgOptionsContext);
