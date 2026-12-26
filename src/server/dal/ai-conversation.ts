import "server-only"
import { requireMembership, requireMembershipOrNull } from "../auth/session"
import { assertCan } from "../auth/permissions"
import prisma from "@/lib/prisma"
import { addAIMessageSchema, createAIConversationSchema, updateAIConversationSchema, updateAIMessageSchema } from "@/lib/schemas/ai-coversations"
import z from "zod"
import { Prisma } from "@/app/generated/prisma/client"

export async function listAIConversations() {
    const { userId, role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "aiconversation:manage")
    const conversations = await prisma.aIConversation.findMany({
        where: { userId, orgId },
        orderBy: {
            updatedAt: "desc"
        }
    })
    return conversations
}

export async function  getAIConversation(id: string) {
    const { userId, role, activeOrgId:orgId } = await requireMembership()
    assertCan(role, "aiconversation:manage")
    const row = await prisma.aIConversation.findFirst({
        where: { id, userId, orgId },
        select: { 
            id: true,
            title: true,
            scopeId: true,
            scopeKind: true,
            messages: {
                select: {
                    id: true,
                    createdAt: true,
                    role: true, 
                    content: true, 
                    status: true, 
                    aiProposedActions: {
                        select: {
                            id: true,
                            title: true
                        }
                    }
                },
                // newest 20, flipped back to chronological order below
                orderBy: {
                    createdAt: "desc"
                },
                take: 20
            },
            updatedAt: true
         }
    })
    // null = not found (or not this user's), so callers can narrow with a plain `if (!row)`
    if (!row) return null
    return { ...row, messages: row.messages.reverse() }
}

export async function createAIConversations(data: z.infer<typeof createAIConversationSchema>) {
    const { userId, role, activeOrgId:orgId } = await requireMembership()
    assertCan(role, "aiconversation:manage")
    const { title, scopeId, scopeKind } = data
    const row = await prisma.aIConversation.create({
        data: {
            title,
            scopeId,
            scopeKind,
            userId,
            orgId
        },
    })
    if (!row) return { error: "Error creating conversation" }
    return row
}

export async function addAIMessage(conversationId: string, { aiMessageRole, content, status, citations }: z.infer<typeof addAIMessageSchema>) {
    const m = await requireMembershipOrNull()
    if (!m) return { error: "Invalid action" }
    assertCan(m.role, "aiconversation:manage")
    try {
        const message = await prisma.$transaction(async (tx) => {
        await tx.aIConversation.update({
            where: { id: conversationId, userId: m.userId, orgId: m.activeOrgId },
            data: { 
                updatedAt: new Date()
            }
        })

        const row = await tx.aIMessage.create({
            data: {
                aiConversationId: conversationId,
                role: aiMessageRole,
                content,
                citations,
                status,
            }
        })

        return row
    })
    if (!message) return { error: "Message was not created" }
    return message
    } catch(error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return { error: "Not found" }
        throw error
    }
}

export async function updateAIMessage(id: string, data: z.infer<typeof updateAIMessageSchema>) {
    const m = await requireMembershipOrNull()
    if (!m) return null
    const { userId, role, activeOrgId:orgId } = m
    assertCan(role, "aiconversation:manage")
    try {
        const update = await prisma.aIMessage.update({
            where: { id, aiConversation: { userId, orgId } },
            data
        })
        return update
    } catch(error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return { error: "Not found" }
        throw error
    }
}

export async function updateAIConversationTitle(data: z.infer<typeof updateAIConversationSchema>) {
    const { userId, role, activeOrgId:orgId } = await requireMembership()
    assertCan(role, "aiconversation:manage")
    const { id, title } = data
    try {
        const update = await prisma.aIConversation.update({
            where: { id, userId, orgId },
            data: { title }
        })
        return update
    } catch(e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") return { error: "Not found" }
        throw e
    }
}

export async function deleteAIConversation(id: string) {
    const { userId, role, activeOrgId:orgId } = await requireMembership()
    assertCan(role, "aiconversation:manage")
    try {
        const row = await prisma.aIConversation.delete({
            where: { id, userId, orgId },
        })
        return row
    } catch(e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") return { error: "Not found" }
        throw e
    }
}