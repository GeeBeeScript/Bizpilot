"use server"

import z from "zod"
import { unstable_rethrow } from "next/navigation"
import { searchWorkspace } from "@/server/dal/search"

export const searchAction = async (query: unknown) => {
    const parsed = z.string().max(100).safeParse(query)
    if (!parsed.success) return []
    try {
        return await searchWorkspace(parsed.data)
    } catch (error) {
        unstable_rethrow(error)
        console.error(error)
        return []
    }
}
