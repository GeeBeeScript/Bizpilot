"use server"

import { revalidatePath } from "next/cache"
import { unstable_rethrow } from "next/navigation"
import z from "zod"
import { ForbiddenError } from "@/lib/error"
import { createAutomationSchema, updateAutomationSchema } from "@/lib/schemas/automations"
import { createAutomation, deleteAutomation, setAutomationActive, updateAutomation } from "@/server/dal/automations"

const idSchema = z.string().min(2).max(100)

/** The first zod message, so the builder can show what's wrong ("Update task only works with task triggers") */
const firstIssue = (error: z.ZodError) => error.issues[0]?.message ?? "Invalid input"

const refresh = (id?: string) => {
    revalidatePath("/u/automations")
    if (id) revalidatePath(`/u/automations/${id}`)
    revalidatePath("/u/dashboard")
}

const fail = (error: unknown) => {
    unstable_rethrow(error)
    if (error instanceof ForbiddenError) return { error: error.message }
    console.error("[automations]", error)
    return { error: "Something went wrong. Try again" }
}

export const createAutomationAction = async (input: unknown) => {
    const parsed = createAutomationSchema.safeParse(input)
    if (!parsed.success) return { error: firstIssue(parsed.error) }
    try {
        const row = await createAutomation(parsed.data)
        refresh(row.id)
        return row
    } catch (error) {
        return fail(error)
    }
}

export const updateAutomationAction = async (id: string, input: unknown) => {
    const parsedId = idSchema.safeParse(id)
    const parsed = updateAutomationSchema.safeParse(input)
    if (!parsedId.success) return { error: "Invalid input" }
    if (!parsed.success) return { error: firstIssue(parsed.error) }
    try {
        const res = await updateAutomation(parsedId.data, parsed.data)
        refresh(parsedId.data)
        return res
    } catch (error) {
        return fail(error)
    }
}

export const setAutomationActiveAction = async (id: string, active: boolean) => {
    const parsedId = idSchema.safeParse(id)
    const parsedActive = z.boolean().safeParse(active)
    if (!parsedId.success || !parsedActive.success) return { error: "Invalid input" }
    try {
        const res = await setAutomationActive(parsedId.data, parsedActive.data)
        refresh(parsedId.data)
        return res
    } catch (error) {
        return fail(error)
    }
}

export const deleteAutomationAction = async (id: string) => {
    const parsedId = idSchema.safeParse(id)
    if (!parsedId.success) return { error: "Invalid input" }
    try {
        const res = await deleteAutomation(parsedId.data)
        refresh()
        return res
    } catch (error) {
        return fail(error)
    }
}
