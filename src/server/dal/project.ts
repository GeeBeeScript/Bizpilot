import "server-only";
import { requireMembership } from "../auth/session";
import { assertCan } from "../auth/permissions";
import prisma from "@/lib/prisma";
import { cache } from "react";
import {
  Health,
  MilestoneStatus,
  Project,
  ProjectStatus,
  TaskStatus,
} from "@/types";
import z, { date } from "zod";
import { Prisma } from "@/app/generated/prisma/client";
import { notFound } from "next/navigation";
import { getInitials, toKeyPrefix } from "@/lib/utilitymethods";
import { logActivity } from "./activity";
import {
  createProjectSchema,
  updateProjectSchema,
} from "@/lib/schemas/projects";
import { ForbiddenError } from "@/lib/error";
import { inngest } from "../jobs/client";

export type projectRow = Prisma.ProjectGetPayload<typeof projectSelect>;

export const projectSelect = {
  include: {
    client: {
      select: { id: true, name: true, initials: true, tone: true },
    },
    manager: {
      select: {
        id: true,
        name: true,
        initials: true,
        avatarUrl: true,
        online: true,
      },
    },
    team: {
      select: {
        id: true,
        name: true,
        initials: true,
        avatarUrl: true,
        online: true,
      },
    },
    tasks: {
      select: { id: true, key: true, title: true, status: true, dueDate: true },
    },
    documents: {
      select: { id: true, name: true, kind: true, size: true, status: true },
    },
    milestones: {
      select: { id: true, name: true, date: true, status: true },
    },
  },
} satisfies Prisma.ProjectDefaultArgs;

export async function fetchProject(id: string) {
  const { activeOrgId } = await requireMembership();
  const row = await prisma.project.findFirst({
    where: { id, orgId: activeOrgId },
    ...projectSelect,
  });
  if (!row) return notFound();
  return toProject(row);
}
export const getProject = cache(fetchProject);

export function toProject(row: projectRow): Project {
  return {
    id: row.id,
    name: row.name,
    client: row.client,
    description: row.description,
    manager: row.manager
      ? {
          id: row.manager.id,
          name: row.manager.name,
          initials: row.manager.initials ?? getInitials(row.manager.name),
          avatarUrl: row.manager.avatarUrl ?? undefined,
          online: row.manager.online ?? undefined,
        }
      : undefined,
    progress: row.tasks.length
      ? Math.round(
          (row.tasks.filter((item) => item.status === "done").length /
            row.tasks.length) * 100,
        ) 
      : 0,
    startDate: row.startDate.toISOString(),
    deadline: row.deadline.toISOString(),
    status: row.status.replace("_", "-") as ProjectStatus,
    health: row.health.replace("_", "-") as Health,
    openTasks: row.tasks.filter(
      (item) => item.status !== "done" && item.status !== "review",
    ).length,
    blocker: row.blocker ?? undefined,
    budget: row.budget,
    spent: row.spent,
    team: row.team.map((item) => ({
      id: item.id,
      name: item.name,
      initials: item.initials ?? getInitials(item.name),
      avatarUrl: item.avatarUrl ?? undefined,
      online: item.online ?? undefined,
    })),
    tasks: row.tasks.map((item) => ({
      id: item.id,
      key: item.key,
      title: item.title,
      status: item.status.replace("_", "-") as TaskStatus,
      dueDate: item.dueDate.toISOString(),
    })),
    documents: row.documents.map((item) => ({
      id: item.id,
      name: item.name,
      kind: item.kind,
      size: item.size.toString(),
      status: item.status,
    })),
    orgId: row.orgId,
    milestones: row.milestones.map((item) => ({
      id: item.id,
      name: item.name,
      status: ( item.status !== "done" && ( item.date.getTime() < Date.now() ) ? "late" : item.status.replace("_", "-") as MilestoneStatus ),
      date: item.date.toISOString(),
      orgId: row.orgId,
      projectId: row.id,
    })),
    clientCollaboration: row.clientCollaboration,
    priority: row.priority,
  };
}

export const listProjectOptions = cache(async (clientId?: string) => {
  const { activeOrgId: orgId } = await requireMembership();
  const projects = await prisma.project.findMany({
    where: { orgId, ...(clientId && { clientId }) },
    select: { id: true, name: true, client: { select: { name: true } } }
  });
  if (projects.length === 0) return [];
  return projects
}
)

export async function listProjects(clientId?: string) {
  const { activeOrgId: orgId } = await requireMembership();
  const projects = await prisma.project.findMany({
    where: { orgId, ...(clientId && { clientId }) },
    ...projectSelect,
  });
  if (projects.length === 0) return [];
  return projects.map((project) => toProject(project));
}

export async function createProject(data: z.infer<typeof createProjectSchema>) {
  const { userId, role, activeOrgId } = await requireMembership();
  assertCan(role, "project:create");
  const {
    name,
    clientId,
    description,
    managerId,
    startDate,
    deadline,
    status,
    health,
    blocker,
    budget,
    spent,
    team,
    clientCollaboration,
    priority,
  } = data;

  await verifyTeam(activeOrgId, team);
  await managerClientVerification(activeOrgId, managerId, clientId);

  const project = await prisma.project.create({
    data: {
      name,
      keyPrefix: toKeyPrefix(name),
      clientId,
      description,
      managerId,
      startDate,
      deadline,
      status,
      health,
      blocker: blocker ?? undefined,
      budget,
      spent,
      team: {
        connect: team.map((item) => ({ id: item })),
      },
      orgId: activeOrgId,
      clientCollaboration,
      priority,
    },
  });
  try {
    await inngest.send({
      name: "project/created",
      data: {
        orgId: activeOrgId,
        projectId: project.id,
        actorId: userId,
        source: "user"
      }
    })
  } catch(error) {
    console.error("[jobs] project/created not sent ", error)
  }
  await logActivity({
    orgId: activeOrgId,
    actorId: userId,
    verb: "created project",
    target: project.name,
    kind: "create",
    href: `/u/projects/${project.id}`,
    clientId: project.clientId,
    projectId: project.id,
  });
  return project;
}

export async function updateProject(
  id: string,
  data: z.infer<typeof updateProjectSchema>,
) {
  const { userId, role, activeOrgId: orgId } = await requireMembership();
  assertCan(role, "project:update");
  const { team, ...scalars } = data;

  await verifyTeam(orgId, team);
  await managerClientVerification(orgId, scalars.managerId);

  try {
    const update = await prisma.project.update({
      where: { id, orgId },
      data: {
        ...scalars,
        orgId,
        ...(team && { team: { set: team.map((id) => ({ id })) } }),
      },
    });
    await logActivity({
      orgId,
      actorId: userId,
      verb: scalars.status ? "changed the status of" : "updated",
      target: update.name,
      kind: "update",
      href: `/u/projects/${update.id}`,
      context: scalars.status ? `Now ${scalars.status.replace("_", " ")}` : undefined,
      clientId: update.clientId,
      projectId: update.id,
    });
    return update;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    )
      return notFound();
    throw error;
  }
}

export async function archiveProjects(id: string) {
  const { role, activeOrgId: orgId } = await requireMembership();
  assertCan(role, "project:update");
  const row = await prisma.project.updateMany({
    where: { id, orgId },
    data: {
      status: "on_hold",
    },
  });
  if (row.count === 0) return notFound();
  return row;
}

const verifyTeam = async (orgId: string, team?: string[]) => {
  if (team) {
    const n = await prisma.membership.count({
      where: { orgId, userId: { in: team } },
    });
    if (n !== new Set(team).size) throw new Error("Invalid team member");
  }
};

export async function managerClientVerification(
  activeOrgId: string,
  managerId?: string | null,
  clientId?: string,
) {
  if (managerId) {
    const managerMembership = await prisma.membership.findFirst({
      where: { userId: managerId, orgId: activeOrgId },
    });
    if (!managerMembership) throw new ForbiddenError();
  }

  if (clientId) {
    const client = await prisma.client.findFirst({
      where: {
        id: clientId,
        orgId: activeOrgId,
      },
    });
    if (!client) throw new ForbiddenError();
  }
}
