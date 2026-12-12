import { Priority, TaskStatus } from "@/app/generated/prisma/enums";
import z from "zod";

export const createTaskSchema = z.object({
    title: z.string().min(2).max(100),
    description: z.string().min(2).max(200).optional(),
    assigneeId: z.string().min(2).max(100),
    status: z.enum(TaskStatus),
    priority: z.enum(Priority),
    startDate: z.coerce.date(),
    dueDate: z.coerce.date(),
    comments: z.number().min(0).max(200).optional(),
    attachments: z.number().min(0).max(200).optional(),
})

export const updateTaskSchema = z.object({
    title: z.string().min(2).max(100).optional(),
    description: z.string().min(2).max(200).nullable().optional(),
    assigneeId: z.string().min(2).max(100).optional(),
    status: z.enum(TaskStatus).optional(),
    priority: z.enum(Priority).optional(),
    startDate: z.coerce.date().optional(),
    dueDate: z.coerce.date().optional(),
    comments: z.number().min(0).max(200).optional(),
    attachments: z.number().min(0).max(200).optional(),
})