/**
 * Sample workspace behind the public demo (/demo/u). Everything comes from src/lib/mock, so the
 * demo needs no session or database. Same shapes the real /u pages get from the DAL.
 */
import { currentOrg, currentUser, people } from "@/lib/mock/people";
import { clients, projects } from "@/lib/mock/workspace";
import type { Viewer } from "@/types";

const org = { id: currentOrg.id, name: currentOrg.name, initials: currentOrg.initials, role: "owner", kind: "internal" } as Viewer["activeOrg"];

export const demoViewer: Viewer = {
  user: { id: currentUser.id, name: currentUser.name, email: currentUser.email ?? "sarah@cornucopia.studio", initials: currentUser.initials },
  activeOrg: org,
  orgs: [org],
};

/** Pickers in the create/edit drawers */
export const demoOptions = {
  clients: clients.map(({ id, name, initials, tone }) => ({ id, name, initials, tone })),
  projects: projects.map((p) => ({ id: p.id, name: p.name, clientName: p.client.name })),
  members: Object.values(people).map((p) => ({ id: p.id, name: p.name, initials: p.initials })),
};

export const demoMe = { id: currentUser.id, name: currentUser.name, initials: currentUser.initials };

/** Next's searchParams, typed loosely (the demo mirrors /u's ?state= and ?tab= previews) */
export type SP = Promise<Record<string, string | string[] | undefined>>;
export const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
