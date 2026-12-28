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
import { formatBytes, getInitials, safeName } from "@/lib/utilitymethods"
import type { DocumentItem } from "@/types"
import { createId } from "@paralleldrive/cuid2"
import { inngest } from "../jobs/client"

export type documentRow = Prisma.DocumentItemGetPayload<typeof documentSelect>

export const documentSelect = {
    select: {
        id: true,
        name: true,
        description: true,
        key: true,
        kind: true,
        size: true,
        client: {
            select: { id: true, name: true }
        },
        project: {
            select: { id: true, name: true }
        },
        uploadedBy: {
                select: {
                    id: true,
                    name: true,
                    initials: true,
                    image: true
                }
        },
        status: true,
        indexed: true,
        clientVisible: true,
        addedAt: true
    }
}

export async function getDocument(id: string) {
    const { role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "documents:download")
    const doc = await prisma.documentItem.findFirst({
        where: { id, orgId },
        ...documentSelect
    })
    if (!doc) return null
    // Ids for the viewer's client/project links; the shared DocumentItem shape only carries names
    return { ...toDocument(doc), clientId: doc.client.id, projectId: doc.project.id }
} 

export async function listDocuments(filter: { projectId?: string; clientId?: string } = {}): Promise<DocumentItem[]> {
    const { activeOrgId:orgId } = await requireMembership()
    const docs = await prisma.documentItem.findMany({
        where: { orgId, ...filter },
        orderBy: {
            addedAt: "desc"
        },
        ...documentSelect
    })
    return docs.map((d) => toDocument(d))
}

export function toDocument(d: documentRow): DocumentItem {
    return {
        id: d.id,
        name: d.name,
        kind: d.kind,
        size: formatBytes(d.size),
        clientName: d.client.name,
        projectName: d.project.name,
        uploadedBy: {
            id: d.uploadedBy.id,
            name: d.uploadedBy.name,
            initials: d.uploadedBy.initials ?? getInitials(d.uploadedBy.name),
            avatarUrl: d.uploadedBy.image ?? undefined,
        },
        uploadedAt: d.addedAt.toISOString(),
        status: d.status,
        indexed: d.indexed,
        clientVisible: d.clientVisible
    }
}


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
    const { userId, role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, 'documents:upload')
    const doc = await prisma.documentItem.findFirst({
        where: { id: docId, orgId },
        select: { id: true, key: true, kind: true }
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
                // PDF/Word go on to the indexing job, which sets "ready" when it's done.
                // Starting at "processing" lets the page see the document is still busy.
                status: doc.kind === "pdf" || doc.kind === "docx" ? "processing" : "ready",
                size: stat.size,
            }
        })
        // The upload already succeeded, so a failed send is only logged
        try {
            await inngest.send({
                name: "document/uploaded",
                data: { orgId, documentId: docStatusUpdate.id, actorId: userId, source: "user" }
            })
        } catch (error) {
            console.error("[jobs] document/uploaded not sent", error)
        }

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
        // A failed index doesn't mean the file is broken; only half-finished uploads are off limits
        where: { id: docId, orgId, status: { not: "uploading" } },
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