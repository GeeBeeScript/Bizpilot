import {
  createContactSchema,
  updateContactSchema,
} from "@/lib/schemas/contact";
import "server-only";
import z from "zod";
import { requireMembership } from "../auth/session";
import { assertCan } from "../auth/permissions";
import prisma from "@/lib/prisma";
import { getInitials } from "@/lib/utilitymethods";
import { ForbiddenError } from "@/lib/error";

export async function createContact(data: z.infer<typeof createContactSchema>) {
  const { activeOrgId, role } = await requireMembership();
  assertCan(role, "client:create");
  const { name, title, email, phone, isCollaborator, clientId } = data;
  const clientInOrg = await prisma.client.findFirst({
    where: { id: clientId, orgId: activeOrgId }
  })
  if (!clientInOrg) throw new ForbiddenError()
  const contact = await prisma.contact.create({
    data: {
      name,
      initials: getInitials(name),
      title: title,
      email: email,
      phone: phone ?? undefined,
      isCollaborator,
      active: false,
      clientId: clientInOrg.id,
      orgId: activeOrgId,
    },
  });
  if (!contact) throw new ForbiddenError();
  return contact;
}

export async function updateContact(id: string, clientId: string, data: z.infer<typeof updateContactSchema>) {
  const { activeOrgId, role } = await requireMembership();
  assertCan(role, "client:create");
  const update = await prisma.contact.update({
    where: { id, clientId, orgId: activeOrgId },
    data: data,
  });
  if (!update) throw new ForbiddenError();
  return update
}

export async function setContactActive(id: string, clientId: string, active: boolean) {
  const { activeOrgId, role } = await requireMembership();
  assertCan(role, "client:create");
  const contact = await prisma.contact.update({
    where: { id, clientId, orgId: activeOrgId },
    data: {
      active,
    },
  });
  if (!contact) return { error: "Contact could not be updated" };
  return contact;
}
