import "server-only"
import prisma from "@/lib/prisma"
import { requireMembership } from "../auth/session"
import type { SearchResult } from "@/lib/search"

const PER_GROUP = 6

/**
 * Workspace search: case-insensitive substring match per entity (ILIKE).
 * Fine at this size; E1/C5: move to Postgres full-text (tsvector + GIN) or the AI index
 * once data grows or documents need searching (C3).
 */
export async function searchWorkspace(query: string): Promise<SearchResult[]> {
    const { activeOrgId: orgId } = await requireMembership()
    const q = query.trim()
    if (q.length < 2) return []
    const has = { contains: q, mode: "insensitive" as const }

    const [clients, projects, tasks, members] = await Promise.all([
        prisma.client.findMany({
            where: { orgId, OR: [{ name: has }, { industry: has }] },
            select: { id: true, name: true, industry: true, status: true },
            take: PER_GROUP,
        }),
        prisma.project.findMany({
            where: { orgId, OR: [{ name: has }, { client: { name: has } }] },
            select: { id: true, name: true, status: true, client: { select: { name: true } } },
            take: PER_GROUP,
        }),
        prisma.task.findMany({
            where: { orgId, OR: [{ title: has }, { key: has }] },
            select: { id: true, key: true, title: true, status: true, projectId: true, project: { select: { name: true, client: { select: { name: true } } } } },
            orderBy: { updatedAt: "desc" },
            take: PER_GROUP,
        }),
        prisma.membership.findMany({
            where: { orgId, kind: "internal", status: "active", user: { OR: [{ name: has }, { email: has }] } },
            select: { role: true, user: { select: { id: true, name: true, email: true } } },
            take: PER_GROUP,
        }),
    ])

    return [
        ...clients.map((c) => ({ id: `c-${c.id}`, group: "Clients" as const, title: c.name, parent: c.industry ?? "", status: c.status, href: `/u/clients/${c.id}` })),
        ...members.map((m) => ({ id: `p-${m.user.id}`, group: "People" as const, title: m.user.name, parent: m.user.email, meta: m.role, href: "/u/team" })),
        ...projects.map((p) => ({ id: `pr-${p.id}`, group: "Projects" as const, title: p.name, parent: p.client.name, status: p.status.replace("_", "-"), href: `/u/projects/${p.id}` })),
        ...tasks.map((t) => ({ id: `t-${t.id}`, group: "Tasks" as const, title: t.title, parent: `${t.project.client.name} / ${t.project.name}`, meta: t.key, status: t.status.replace("_", "-"), href: `/u/projects/${t.projectId}?tab=tasks` })),
    ]
}
