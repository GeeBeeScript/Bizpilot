import { AIMessageRole, AIMessageStatus, AIScopeKind } from "@/app/generated/prisma/enums";
import z from "zod";


export const createAIConversationSchema = z.object({
    title: z.string().min(2).max(100),
    scopeId: z.string().min(2).max(100).optional(),
    scopeKind: z.enum(AIScopeKind).optional(),
})

export const updateAIConversationSchema = z.object({
    id: z.string().min(2).max(100),
    title: z.string().min(2).max(100),
})

export const addAIMessageSchema = z.object({
    aiMessageRole: z.enum(AIMessageRole),
    content: z.string(),
    citations: z.string().array(),
    status: z.enum(AIMessageStatus)
})

export const updateAIMessageSchema = z.object({
    aiMessageRole: z.enum(AIMessageRole).optional(),
    content: z.string().optional(),
    citations: z.string().array(),
    status: z.enum(AIMessageStatus).optional()
})