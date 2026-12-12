import { Priority, TaskStatus } from "@/app/generated/prisma/enums";
import z from "zod";

export const createTaskSchema = z.object({
    key: z.string().min(2).max(100),
    title: z.string().min(2).max(100),
    description: z.string().min(2).max(200).optional(),
    projectId: z.string().min(2).max(100),
    clientId: z.string().min(2).max(100),
    assigneeId: z.string().min(2).max(100),
    status: z.enum(TaskStatus),
    priority: z.enum(Priority),
    startDate: z.coerce.date(),
    dueDate: z.coerce.date(),
    comments: z.number().min(0).max(200).optional(),
    attachments: z.number().min(0).max(200).optional(),
})

export const updateTaskSchema = z.object({
    key: z.string().min(2).max(100),
    title: z.string().min(2).max(100),
    description: z.string().min(2).max(200).optional(),
    clientId: z.string().min(2).max(100),
    assigneeId: z.string().min(2).max(100),
    status: z.enum(TaskStatus),
    priority: z.enum(Priority),
    startDate: z.coerce.date(),
    dueDate: z.coerce.date(),
    comments: z.number().min(0).max(200).optional(),
    attachments: z.number().min(0).max(200).optional(),
})