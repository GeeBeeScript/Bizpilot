/**
 * The server actions the product UI calls, routed through a demo guard.
 *
 * In the real app (/u) every export is the untouched server action. In the public demo (/demo/u)
 * nothing reaches the server (there is no session, and the DAL would send visitors to /login):
 * - "keep": edits the UI already shows optimistically (status moves, role changes…) report
 *   success, so the change stays on screen until reload
 * - "block": creates, deletes, archives and uploads return { error: DEMO_NOTE }, which the
 *   UI's normal error path shows (notify turns it into a friendly "demo workspace" note)
 *
 * When you add an action the product UI calls, export it from here too.
 */
import { DEMO_NOTE, isDemoPath } from "@/lib/demo";
import type { SearchResult } from "@/lib/search";
import { signOutHandler as _signOut } from "@/actions/auth-actions";
import * as automations from "@/actions/automation-actions";
import * as clients from "@/actions/client-actions";
import * as contacts from "@/actions/contact-actions";
import * as docs from "@/actions/document-actions";
import * as milestones from "@/actions/milestone-actions";
import * as orgs from "@/actions/org-actions";
import * as projects from "@/actions/project-actions";
import * as search from "@/actions/search-actions";
import * as tasks from "@/actions/task-actions";
import * as team from "@/actions/team-actions";

type Fn = (...args: never[]) => Promise<unknown>;
const pause = () => new Promise((r) => setTimeout(r, 280)); // feels like a real save

const guard = <F extends Fn>(action: F, mode: "keep" | "block" | ((...a: Parameters<F>) => unknown)): F =>
  (async (...args: Parameters<F>) => {
    if (!isDemoPath()) return action(...args);
    await pause();
    if (mode === "keep") return { demo: true };
    if (mode === "block") return { error: DEMO_NOTE };
    return mode(...args);
  }) as F;

/** Demo search over the sample workspace (loaded only when the demo needs it) */
const demoSearch = async (query: unknown): Promise<SearchResult[]> => {
  const q = String(query ?? "").trim().toLowerCase();
  if (q.length < 2) return [];
  const W = await import("@/lib/mock/workspace");
  const hit = (s: string) => s.toLowerCase().includes(q);
  return [
    ...W.clients.filter((c) => hit(c.name)).map((c) => ({ id: `c-${c.id}`, group: "Clients" as const, title: c.name, parent: c.industry, status: c.status, href: `/u/clients/${c.id}` })),
    ...W.projects.filter((p) => hit(p.name) || hit(p.client.name)).map((p) => ({ id: `pr-${p.id}`, group: "Projects" as const, title: p.name, parent: p.client.name, status: p.status, href: `/u/projects/${p.id}` })),
    ...W.tasks.filter((t) => hit(t.title)).slice(0, 8).map((t) => ({ id: `t-${t.id}`, group: "Tasks" as const, title: t.title, parent: t.projectName ?? "", status: t.status, href: `/u/tasks` })),
  ];
};

// Leaving the demo: a full load back to the marketing site (no session to clear)
// eslint-disable-next-line @next/next/no-location-assign-relative-destination
export const signOutHandler = guard(_signOut, () => window.location.assign("/"));
export const switchOrg = guard(orgs.switchOrg, "block");
export const searchAction = guard(search.searchAction, demoSearch);

export const createClientAction = guard(clients.createClientAction, "block");
export const updateClientAction = guard(clients.updateClientAction, "keep");
export const archiveClientAction = guard(clients.archiveClientAction, "block");

export const createContactAction = guard(contacts.createContactAction, "block");
export const updateContactAction = guard(contacts.updateContactAction, "block");
export const setContactActiveAction = guard(contacts.setContactActiveAction, "keep");

export const requestUploadAction = guard(docs.requestUploadAction, "block");
export const completeUploadAction = guard(docs.completeUploadAction, "block");

export const createMilestoneAction = guard(milestones.createMilestoneAction, "block");
export const updateMilestoneAction = guard(milestones.updateMilestoneAction, "keep");
export const deleteMilestoneAction = guard(milestones.deleteMilestoneAction, "block");

export const createProjectAction = guard(projects.createProjectAction, "block");
export const updateProjectAction = guard(projects.updateProjectAction, "keep");
export const archiveProjectAction = guard(projects.archiveProjectAction, "block");

export const createTaskAction = guard(tasks.createTaskAction, "block");
export const updateTaskAction = guard(tasks.updateTaskAction, "keep");
export const deleteTaskAction = guard(tasks.deleteTaskAction, "block");

export const createInviteAction = guard(team.createInviteAction, "block");
export const createPortalInviteAction = guard(team.createPortalInviteAction, "block");
export const resendInviteAction = guard(team.resendInviteAction, "keep");
export const revokeInviteAction = guard(team.revokeInviteAction, "keep");
export const changeMemberRoleAction = guard(team.changeMemberRoleAction, "keep");
export const setMemberStatusAction = guard(team.setMemberStatusAction, "keep");

// Automations: toggles and saves stay on screen; creating and deleting need an account
export const createAutomationAction = guard(automations.createAutomationAction, "block");
export const updateAutomationAction = guard(automations.updateAutomationAction, "keep");
export const setAutomationActiveAction = guard(automations.setAutomationActiveAction, "keep");
export const deleteAutomationAction = guard(automations.deleteAutomationAction, "block");
