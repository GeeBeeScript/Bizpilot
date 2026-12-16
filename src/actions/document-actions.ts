"use server"

import { paths } from "@/app/paths"
import { ForbiddenError } from "@/lib/error"
import { uploadFileSchema } from "@/lib/schemas/document"
import { completeUpload, deleteDocument, downloadDocument, requestUpload } from "@/server/dal/document"
import { revalidatePath } from "next/cache"
import { unstable_rethrow } from "next/navigation"
import z from "zod"

const docIdSchema = z.string().min(2).max(100)

/** Known, user-safe messages pass through; anything else (Prisma, R2) stays on the server */
const toActionError = (error: unknown, fallback: string) => {
    unstable_rethrow(error)
    if (error instanceof ForbiddenError) return { error: error.message }
    console.error("[documents]", error)
    return { error: fallback }
}

export const requestUploadAction = async (input: unknown) => {
    const parsed = uploadFileSchema.safeParse(input)
    if (!parsed.success) return { error: "Invalid input" }
    try {
        return await requestUpload(parsed.data)
    } catch (error) {
        return toActionError(error, "Couldn't start the upload")
    }
}

export const completeUploadAction = async (docId: string) => {
    const parsed = docIdSchema.safeParse(docId)
    if (!parsed.success) return { error: "Invalid input" }
    try {
        const res = await completeUpload(parsed.data)
        if ("error" in res) return { error: res.error ?? "Upload failed" }
        revalidatePath(paths.product.documentPage())
        return { ok: true as const }
    } catch (error) {
        return toActionError(error, "Couldn't verify the upload")
    }
}

export const downloadDocumentAction = async (docId: string, preview: boolean) => {
    const parsed = z.object({ docId: docIdSchema, preview: z.boolean() }).safeParse({ docId, preview })
    if (!parsed.success) return { error: "Invalid input" }
    try {
        const res = await downloadDocument(parsed.data.docId, parsed.data.preview)
        if (typeof res === "object") return { error: res.error }
        return { url: res }
    } catch (error) {
        return toActionError(error, "Couldn't prepare the download")
    }
}

export const deleteDocumentAction = async (docId: string) => {
    const parsed = docIdSchema.safeParse(docId)
    if (!parsed.success) return { error: "Invalid input" }
    try {
        const res = await deleteDocument(parsed.data)
        if (res && "error" in res) return { error: res.error }
        revalidatePath(paths.product.documentPage())
    } catch (error) {
        return toActionError(error, "Couldn't delete the document")
    }
}
