import { MileStoneStatus } from "@/app/generated/prisma/enums";
import z from "zod";

export const createMilestoneSchema = z.object({
    name: z.string().min(2).max(100),
    date: z.coerce.date(),
    status: z.enum(MileStoneStatus),
})

export const updateMilestoneSchema = z.object({
    name: z.string().min(2).max(100).optional(),
    date: z.coerce.date().optional(),
    status: z.enum(MileStoneStatus).optional(),
})