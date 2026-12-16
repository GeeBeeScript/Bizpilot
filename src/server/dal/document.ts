import "server-only"
import { requireMembership } from "../auth/session"
import { assertCan } from "../auth/permissions"
import z from "zod"
import { uploadFileSchema } from "@/lib/schemas/document"
import prisma from "@/lib/prisma"
import { ForbiddenError } from "@/lib/error"
import { kindFromMime, validateDocument } from "@/lib/upload-validation"
import { deleteObject, presignDownload, presignedUpload, statObject } from "../storage"
import { Prisma } from "@/app/generated/prisma/client"
import { notFound } from "next/navigation"
import { safeName } from "@/lib/utilitymethods"
import { createId } from "@paralleldrive/cuid2"

export async function requestUpload({ fileName, fileDescription, projectId, indexed, clientVisible, contentType, size }: z.infer<typeof uploadFileSchema>) {
    const { userId, role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "documents:upload")

    const uploadVerification = await prisma.project.findFirst({
            where: { 
                id: projectId, 
                orgId, 
                ...( role === "owner" || role === "admin" ? {} : { team: { some: { id: userId } } }  )
            }
    })
    if (!uploadVerification) throw new ForbiddenError("Invalid credentials")
    const { valid, error } = validateDocument(contentType, size)
    if (!valid) throw new ForbiddenError(error!)

    try {
        const id = createId()
        const key = `${orgId}/${id}/v1/${safeName(fileName)}`
        const doc = await prisma.documentItem.create({
            data: {
                id,
                name: fileName,
                description: fileDescription,
                kind: kindFromMime(contentType),
                size,
                key,
                clientId: uploadVerification.clientId,
                projectId: uploadVerification.id,
                uploadedById: userId,
                orgId,
                status: "uploading",
                indexed,
                clientVisible
            },
            select: { id: true, key: true }
        })
       const url = await presignedUpload(doc.key, contentType)
        return { documentId: doc.id, url }
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return { error: "Document was not added to db" }
        throw error
    }
}


export async function completeUpload(docId: string) {
    const { role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, 'documents:upload')
    const doc = await prisma.documentItem.findFirst({
        where: { id: docId, orgId },
        select: { id: true, key: true }
    })
    if (!doc) return { error: "Document was not found" }
    const stat = await statObject(doc.key)
    if (!stat) {
        await removeDoc(doc.id, doc.key, orgId)
        return { error: "Upload error" }
    }
    const { valid, error } = validateDocument(stat.contentType, stat.size)
    if (!valid) {
        await removeDoc(doc.id, doc.key, orgId)
        return { error }
    }
    try {
        const docStatusUpdate = await prisma.documentItem.update({
            where: { id: doc.id, orgId },
            data: {
                status: "ready", size: stat.size,
            }
        })
        return { valid, stat }
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return notFound()
        throw error
    }
}

export async function downloadDocument(docId: string, inline: boolean) {
    const { role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, 'documents:download')
    const doc = await prisma.documentItem.findFirst({
        where: { id: docId, orgId, status: "ready" },
        select: { name: true, key: true }
    })
    if (!doc) return { error: "Document does not exist" }
    const url = await presignDownload(doc.key, doc.name, inline)
    return url
}

export async function deleteDocument(docId: string) {
    const { role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, 'documents:delete')
    const doc = await prisma.documentItem.findFirst({
        where: { id: docId, orgId }
    })
    if (!doc) return { error: "Document does not exist" }
    
    await removeDoc(doc.id, doc.key, orgId)
}

export async function removeDoc(docId: string, docKey: string, orgId: string) {
    try {
        await prisma.documentItem.delete({
        where: { id: docId, orgId }
        })
        await deleteObject(docKey)
        return { success: true, error: false }
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return notFound()
        throw error
    }
}