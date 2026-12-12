import { Health, Priority, ProjectStatus } from "@/app/generated/prisma/enums";
import z from "zod";

export const createProjectSchema = z.object({
    name: z.string().min(2).max(100),
    clientId: z.string().min(2).max(100),
    description: z.string().min(2).max(200),
    managerId: z.string().min(2).max(100).optional(),
    startDate: z.coerce.date(),
    deadline: z.coerce.date(),
    status: z.enum(ProjectStatus),
    health: z.enum(Health),
    blocker: z.string().min(2).max(200).optional(),
    budget: z.number().min(1).max(10000000000),
    spent: z.number().min(0).max(10000000000),
    team: z.string().array(),
    clientCollaboration: z.boolean(),
    priority: z.enum(Priority)
})


export const updateProjectSchema = z.object({
    name: z.string().min(2).max(100).optional(),
    description: z.string().min(2).max(200).optional(),
    managerId: z.string().min(2).max(100).nullable().optional(),
    startDate: z.coerce.date().optional(),
    deadline: z.coerce.date().optional(),
    status: z.enum(ProjectStatus).optional(),
    health: z.enum(Health).optional(),
    blocker: z.string().min(2).max(200).nullable().optional(),
    team: z.string().array().optional(),
    budget: z.number().min(1).max(10000000000).optional(),
    spent: z.number().min(0).max(10000000000).optional(),
    clientCollaboration: z.boolean().optional(),
    priority: z.enum(Priority).optional()
})

