import "server-only"
import { cache } from "react"
import { notFound } from "next/navigation"
import prisma from "@/lib/prisma"
import { getInitials } from "@/lib/utilitymethods"
import { requireClientViewer } from "../auth/session"
import { projectSelect, toProject } from "./project"
import { clientSelect, toClient } from "./clients"
import { documentSelect, toDocument } from "./document"
import type { Person, Project } from "@/types"

/**
 * Client-portal reads. Every query is scoped by { orgId, clientId } from requireClientViewer,
 * so a contact only ever sees their own client's shared work.
 */

/** Strip what's internal before it reaches the browser (props are visible in the page payload) */
const forClient = (p: Project): Project => ({
    ...p,
    budget: 0,
    spent: 0,
    blocker: undefined,
    tasks: [],
    documents: [],
})

export const getPortalViewer = cache(async () => {
    const { userId, orgId, clientId } = await requireClientViewer()
    const [user, client, org] = await Promise.all([
        prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { id: true, name: true, initials: true, avatarUrl: true, image: true, email: true } }),
        prisma.client.findFirstOrThrow({ where: { id: clientId, orgId }, ...clientSelect }),
        prisma.organization.findUniqueOrThrow({ where: { id: orgId }, select: { name: true } }),
    ])
    const person: Person = {
        id: user.id,
        name: user.name,
        initials: user.initials ?? getInitials(user.name),
        avatarUrl: user.avatarUrl ?? user.image ?? undefined,
        email: user.email,
    }
    return { person, client: toClient(client), provider: org.name }
})

/** Only projects the team has opened to the client */
export async function listPortalProjects() {
    const { orgId, clientId } = await requireClientViewer()
    const rows = await prisma.project.findMany({
        where: { orgId, clientId, clientCollaboration: true },
        orderBy: { createdAt: "desc" },
        ...projectSelect,
    })
    return rows.map((r) => forClient(toProject(r)))
}

export async function getPortalProject(id: string) {
    const { orgId, clientId } = await requireClientViewer()
    const row = await prisma.project.findFirst({
        where: { id, orgId, clientId, clientCollaboration: true },
        ...projectSelect,
    })
    if (!row) notFound()
    return forClient(toProject(row))
}

/** Documents marked client-visible, optionally for one project */
export async function listPortalDocuments(projectId?: string) {
    const { orgId, clientId } = await requireClientViewer()
    const rows = await prisma.documentItem.findMany({
        where: { orgId, clientId, clientVisible: true, status: { not: "uploading" }, ...(projectId && { projectId }) },
        orderBy: { addedAt: "desc" },
        ...documentSelect,
    })
    return rows.map(toDocument)
}
