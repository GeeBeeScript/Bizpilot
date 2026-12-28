import "server-only";
import { requireMembership } from "../auth/session";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import type {
  ClientStatus,
  Health,
  Prisma,
  ToneOptions,
} from "@/app/generated/prisma/client";
import type { Client } from "@/types";
import { Health as UIHealth } from "@/types";
import { ForbiddenError } from "@/lib/error";
import { getInitials } from "@/lib/utilitymethods";
import { assertCan } from "../auth/permissions";
import z from "zod";
import { updateClientSchema } from "@/lib/schemas/client";
import { cache } from "react";
import { logActivity } from "./activity";
import { inngest } from "../jobs/client";

export type clientRow = Prisma.ClientGetPayload<typeof clientSelect>;

type createClientInputType = {
  name: string;
  industry: string;
  tone: ToneOptions;
  website?: string;
  size: string;
  phone?: string;
  address?: string;
  status: ClientStatus;
  health: Health;
  primaryContactId?: string;
  accountManagerId?: string;
  tags?: string[];
  contractValue?: number;
  renewalDate?: Date;
  summary?: string;
};

export const clientSelect = {
  include: {
    accountManager: {
      select: { id: true, name: true, initials: true, image: true },
    },
    primaryContact: true,
    contacts: {
      select: {
        id: true,
        name: true,
        initials: true,
        title: true,
        email: true,
        isCollaborator: true,
        active: true,
      },
    },
    projects: {
      select: {
        status: true,
        _count: {
          select: { 
            tasks: { where: { status: { not: "done" } } }
           }
        }
      }
    }
  },
} satisfies Prisma.ClientDefaultArgs;

export async function fetchClient(id: string) {
  const { activeOrgId: orgId } = await requireMembership();
  const row = await prisma.client.findFirst({
    where: { id, orgId },
    ...clientSelect,
  });
  if (!row) notFound();
  return toClient(row);
}
export const getClient = cache(fetchClient)


export function toClient(row: clientRow): Client {
  return {
    id: row.id,
    name: row.name,
    initials: row.initials,
    tone: row.tone,
    // Optional since onboarding can create a client from just a company name
    industry: row.industry ?? "",
    website: row.website ?? undefined,
    size: row.size ?? "",
    phone: row.phone ?? undefined,
    address: row.address ?? undefined,
    status: row.status,
    health: row.health.replace("_", "-") as UIHealth,
    primaryContact: row.primaryContact
      ? {
          id: row.primaryContact.id,
          name: row.primaryContact.name,
          initials: row.primaryContact.initials,
          title: row.primaryContact.title,
          email: row.primaryContact.email,
          isCollaborator: row.primaryContact.isCollaborator,
          active: row.primaryContact.active,
        }
      : undefined,
    contacts: row.contacts,
    accountManager: row.accountManager
      ? {
          id: row.accountManager.id,
          name: row.accountManager.name,
          initials:
            row.accountManager.initials ?? getInitials(row.accountManager.name),
          avatarUrl: row.accountManager.image ?? undefined,
        }
      : undefined,
    activeProjects: row.projects.filter((item) => item.status === "active")
      .length,
    completedProjects: row.projects.filter(
      (item) => item.status === "completed",
    ).length,
    openTasks: row.projects.reduce((sum, p) => sum + p._count.tasks, 0),
    lastActivity: row.updatedAt.toISOString(),
    pendingApprovals: 0,
    tags: row.tags,
    contractValue: row.contractValue ?? 0,
    renewalDate: row.renewalDate?.toISOString(),
    summary: row.summary ?? undefined,
  };
}

export async function listClients() {
  const { activeOrgId } = await requireMembership();
  const clients = await prisma.client.findMany({
    where: { orgId: activeOrgId },
    ...clientSelect,
  });
  if (clients.length === 0) return [];
  const clientsArr = clients.map((item) => toClient(item));
  return clientsArr;
}

export async function createClient(data: createClientInputType) {
  const { userId, activeOrgId, role } = await requireMembership();
  assertCan(role, "client:create");
  const {
    name,
    industry,
    website,
    size,
    phone,
    address,
    status,
    health,
    primaryContactId,
    accountManagerId,
    tags,
    contractValue,
    renewalDate,
    summary,
  } = data;

  if (accountManagerId) {
    const acctManagerMembership = await prisma.membership.findFirst({
        where: { 
          userId: accountManagerId, 
          orgId: activeOrgId,
          status: "active",
        },
        select: { userId: true }
      })
      if (!acctManagerMembership) return { error: "Account manager is an invalid user" }
  }


  const row = await prisma.client.create({
    data: {
      name,
      initials: getInitials(name),
      industry,
      website: website ?? null,
      size: size,
      phone: phone ?? null,
      address: address ?? null,
      status,
      health,
      orgId: activeOrgId,
      primaryContactId,
      accountManagerId: accountManagerId ?? null,
      tags: tags ?? [],
      contractValue: contractValue ?? null,
      renewalDate: renewalDate ?? null,
      summary: summary ?? null,
    },
  });
  if (!row) throw new ForbiddenError();
  // Send event
  try {
    await inngest.send({
      name: "client/created",
      data: { 
        orgId: activeOrgId,
        actorId: userId,
        clientId: row.id,
        source: "user"
       }
    })
  } catch(error) {
    console.error("[jobs] client/created not sent ", error)
  }
  await logActivity({
    orgId: activeOrgId,
    actorId: userId,
    verb: "added client",
    target: row.name,
    kind: "create",
    href: `/u/clients/${row.id}`,
    clientId: row.id,
  });
  return row;
}

export async function updateClient(id: string, data: z.infer<typeof updateClientSchema>) {
  const { activeOrgId, role } = await requireMembership();
  assertCan(role, "client:create");
  const update = await prisma.client.updateMany({
    where: { id, orgId: activeOrgId },
    data: data,
  });
  if (update.count === 0) return notFound();
  return update;
}

export async function archiveClient(id: string) {
  const { activeOrgId, role } = await requireMembership();
  assertCan(role, "client:create");
  const updateClient = await prisma.client.updateMany({
    where: { id, orgId: activeOrgId },
    data: {
      status: "inactive",
    },
  });
  if (updateClient.count === 0) return notFound()
  return updateClient;
}
