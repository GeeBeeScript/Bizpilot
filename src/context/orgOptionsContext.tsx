"use client";

import { createContext, useContext } from "react";
import type { ClientRef, Person } from "@/types";

/** Org-wide picker options (clients, internal members), loaded once by the product layout */
export type OrgOptions = { clients: ClientRef[]; members: Person[] };

const OrgOptionsContext = createContext<OrgOptions>({ clients: [], members: [] });

export const OrgOptionsProvider = ({
  value,
  children,
}: {
  value: OrgOptions;
  children: React.ReactNode;
}) => <OrgOptionsContext.Provider value={value}>{children}</OrgOptionsContext.Provider>;

export const useOrgOptions = () => useContext(OrgOptionsContext);
