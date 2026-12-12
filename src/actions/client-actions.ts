"use server"

import { paths } from "@/app/paths"
import { ForbiddenError } from "@/lib/error"
import { clientSubmissionSchema, updateClientSchema } from "@/lib/schemas/client"
import { archiveClient, createClient, updateClient } from "@/server/dal/clients"
import { revalidatePath } from "next/cache"
import { unstable_rethrow } from "next/navigation"
import z from "zod"

export const createClientAction = async (input: any) => {
    const parsed = clientSubmissionSchema.safeParse(input)
    if (!parsed.success) return { error: "There is an error with your form input" }
    try {
        const client = await createClient(parsed.data)
        revalidatePath(paths.product.clientsPage())
        return client
    } catch (error) {
        unstable_rethrow(error)
        if (error instanceof ForbiddenError) {
            return { error: error.message }
        }
        return { error: "There was an error during creation" }
    }
}

export const updateClientAction = async (id: string, input: any) => {
    const parsed = updateClientSchema.safeParse(input)
    const parsedId = z.string().min(2).max(100).safeParse(id)
    if (!parsed.success || !parsedId.success) return { error: "There is an error with your form input" }
    try {
        const clientUpdate = await updateClient(id, parsed.data)
        revalidatePath(paths.product.clientsPage())
        return clientUpdate
    } catch (err) {
        unstable_rethrow(err)
        if (err instanceof ForbiddenError) {
            return { error: err.message }
        }
        return { error: "Not allowed" }
    }
}

export const archiveClientAction = async (id: string) => {
    const parsed = z.string().min(2).max(100).safeParse(id)
    if (!parsed.success) return { error: "Invalid input" }
    try {
        const client = await archiveClient(id)
        revalidatePath(paths.product.clientsPage())
        return client
    } catch (err) {
        unstable_rethrow(err)
        if (err instanceof ForbiddenError) {
            return { error: err.message }
        }
        return { error: "Not allowed" }
    }
}