import z from "zod";

export const createContactSchema = z.object({
    name: z.string().min(1).max(100),
    initials: z.string().min(1).max(3),
    title: z.string().min(1).max(100),
    email: z.email(),
    phone: z.string().min(2).max(100).optional(),
    isCollaborator: z.boolean(),
    clientId: z.string().min(2).max(100),
})

export const updateContactSchema = z.object({
    name: z.string().min(1).max(100).optional(),
    initials: z.string().min(1).max(3).optional(),
    title: z.string().min(1).max(100).optional(),
    email: z.email().optional(),
    phone: z.string().min(2).max(100).optional(),
    isCollaborator: z.boolean().optional(),
})