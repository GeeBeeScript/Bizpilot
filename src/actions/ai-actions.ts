"use server"

import { revalidatePath } from "next/cache"
import { unstable_rethrow } from "next/navigation"
import z from "zod"
import { ForbiddenError } from "@/lib/error"
import { createAIConversationSchema, updateAIConversationSchema } from "@/lib/schemas/ai-coversations"
import {
    createAIConversations,
    deleteAIConversation,
    getAIConversation,
    updateAIConversationTitle,
} from "@/server/dal/ai-conversation"
import type { AIMessage } from "@/types"

const idSchema = z.string().min(2).max(100)

const fail = (error: unknown) => {
    unstable_rethrow(error)
    if (error instanceof ForbiddenError) return { error: error.message }
    console.error("[ai]", error)
    return { error: "Something went wrong. Try again" }
}

/** Title from the first question: trimmed to one line and 60 characters */
const titleFrom = (text: string) => {
    const line = text.replace(/\s+/g, " ").trim()
    if (line.length < 2) return "New conversation"
    return line.length > 60 ? `${line.slice(0, 59)}…` : line
}

export const createAIConversationAction = async (input: { firstMessage: string; scopeKind?: string; scopeId?: string }) => {
    const parsed = createAIConversationSchema.safeParse({
        title: titleFrom(input.firstMessage),
        scopeKind: input.scopeKind,
        scopeId: input.scopeId,
    })
    if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" }
    try {
        const row = await createAIConversations(parsed.data)
        if ("error" in row) return { error: row.error }
        revalidatePath("/u/ai")
        return { id: row.id, title: row.title, updatedAt: row.updatedAt.toISOString() }
    } catch (error) {
        return fail(error)
    }
}

/** Messages for one conversation, shaped for the chat UI */
export const loadAIConversationAction = async (id: string): Promise<{ messages: AIMessage[] } | { error: string }> => {
    if (!idSchema.safeParse(id).success) return { error: "Invalid conversation" }
    try {
        const row = await getAIConversation(id)
        if (!row) return { error: "Conversation not found" }
        return {
            messages: row.messages.map((m) => ({
                id: m.id,
                role: m.role,
                text: typeof m.content === "string" ? m.content : "",
                // a reply that never finished loading is shown as stopped
                status: m.role === "assistant" ? (m.status === "thinking" || m.status === "streaming" ? "stopped" : m.status) : undefined,
                createdAt: m.createdAt.toISOString(),
            })),
        }
    } catch (error) {
        return fail(error)
    }
}

export const renameAIConversationAction = async (id: string, title: string) => {
    const parsed = updateAIConversationSchema.safeParse({ id, title: title.trim() })
    if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" }
    try {
        const row = await updateAIConversationTitle(parsed.data)
        if ("error" in row) return { error: row.error }
        revalidatePath("/u/ai")
        return { ok: true as const }
    } catch (error) {
        return fail(error)
    }
}

export const deleteAIConversationAction = async (id: string) => {
    if (!idSchema.safeParse(id).success) return { error: "Invalid conversation" }
    try {
        const row = await deleteAIConversation(id)
        if ("error" in row) return { error: row.error }
        revalidatePath("/u/ai")
        return { ok: true as const }
    } catch (error) {
        return fail(error)
    }
}
