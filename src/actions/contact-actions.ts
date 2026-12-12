"use server";

import { paths } from "@/app/paths";
import { ForbiddenError } from "@/lib/error";
import {
  createContactSchema,
  updateContactSchema,
} from "@/lib/schemas/contact";
import {
  createContact,
  setContactActive,
  updateContact,
} from "@/server/dal/contacts";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import z from "zod";

export const createContactAction = async (input: any) => {
  const parsed = createContactSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid inputs" };
  try {
    const contact = await createContact(parsed.data);
    revalidatePath(paths.product.clientsPage());
    return contact;
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ForbiddenError) {
      return { error: error.message };
    }
    return { error: "Not allowed" };
  }
};

export const updateContactAction = async (id: string, clientId: string, input: any) => {
  const idsValidation  = z.object({ id: z.string().min(2).max(100), clientId: z.string().min(2).max(100) }).safeParse({ id, clientId })
  const parsed = updateContactSchema.safeParse(input);
  if (!parsed.success || !idsValidation.success) return { error: "Invalid input" };
  const { id: contactId, clientId: clientUIId } = idsValidation.data
  try {
    const update = await updateContact(contactId, clientUIId, parsed.data);
    revalidatePath(paths.product.clientsPage());
    return update;
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ForbiddenError) {
      return { error: error.message };
    }
    return { error: "Not allowed" };
  }
};

export const setContactActiveAction = async (id: string, clientId: string, active: boolean) => {
  const parsed = z
    .object({
      id: z.string().min(2).max(100),
      clientId: z.string().min(2).max(100),
      active: z.boolean()
    })
    .safeParse({ id, clientId, active });
  if (!parsed.success) return { error: "Invalid input" };
  const { id: contactId, clientId: clientUIId, active: activeStatus } = parsed.data;
  try {
    const contact = await setContactActive(contactId, clientUIId, activeStatus);
    revalidatePath(paths.product.clientsPage());
    return contact;
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ForbiddenError) {
      return { error: error.message };
    }
    return { error: "Not allowed" };
  }
};
