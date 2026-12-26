import "server-only"

import { DocumentStatus, Prisma } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";
import { randomUUID } from "crypto";

export const loadForIndex = (documentId: string, orgId: string) => {
    return prisma.documentItem.findFirst({
        where: { id: documentId, orgId },
        select: { 
            id: true,
            orgId: true,
            key: true,
            kind: true,
            size: true,
            clientId: true,
            projectId: true
        }
    })
}

export const setDocStatus = (documentId: string, orgId: string, status: DocumentStatus, indexed?: boolean) => {
    return prisma.documentItem.updateMany({
        where: { id: documentId, orgId },
        data: {
            status,
            ...(indexed !== undefined && { indexed })
        }
    })
}

export async function replaceChunks(doc: { id: string; orgId: string; clientId: string; projectId: string }, chunks: { page: number | null; content: string }[], vectors: number[][]) {
    const rows = chunks.map((c, i) => (
        Prisma.sql`(${randomUUID()}, ${doc.id}, ${doc.orgId}, ${doc.clientId}, ${doc.projectId}, ${c.page}, ${c.content}, ${JSON.stringify(vectors[i])}::vector)`
    ))
    await prisma.$transaction(async (tx) => {
        await tx.documentChunk.deleteMany({
            where: { documentId: doc.id }
        })

        await tx.$executeRaw`INSERT INTO "DocumentChunk" ("id", "documentId", "orgId", "clientId", "projectId", "page", "content", "embedding") VALUES ${Prisma.join(rows)}`
    }, { timeout: 30_000 })

    return rows.length
}