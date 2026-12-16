import "server-only"
import prisma from "@/lib/prisma"
import { requireMembership } from "../auth/session"
import { getInitials } from "@/lib/utilitymethods"
import type { ActivityKind } from "@/app/generated/prisma/client"
import type { ActivityItem } from "@/types"

export type ActivityEntry = {
    orgId: string
    /** null = BizPilot AI / system */
    actorId: string | null
    verb: string
    target: string
    kind: ActivityKind
    href?: string
    context?: string
    clientId?: string
    projectId?: string
}

/**
 * Records an activity row after a successful mutation. Never throws: a failed log
 * must not fail the user's action.
 * C2: move to a background job / outbox so it can't slow or be lost with the request.
 */
export async function logActivity(entry: ActivityEntry) {
    try {
        await prisma.activiyItem.create({ data: entry })
    } catch (error) {
        console.error("logActivity failed", error)
    }
}

const activitySelect = {
    include: {
        actor: { select: { id: true, name: true, initials: true, avatarUrl: true } },
        project: { select: { name: true } },
    },
} as const

type ActivityFilter = { clientId?: string; projectId?: string; actorId?: string; take?: number }

export async function listActivity({ clientId, projectId, actorId, take = 30 }: ActivityFilter = {}): Promise<ActivityItem[]> {
    const { activeOrgId: orgId } = await requireMembership()
    const rows = await prisma.activiyItem.findMany({
        where: {
            orgId,
            ...(clientId && { clientId }),
            ...(projectId && { projectId }),
            ...(actorId && { actorId }),
        },
        orderBy: { createdAt: "desc" },
        take,
        ...activitySelect,
    })
    return rows.map((r) => ({
        id: r.id,
        actor: r.actor
            ? {
                id: r.actor.id,
                name: r.actor.name,
                initials: r.actor.initials ?? getInitials(r.actor.name),
                avatarUrl: r.actor.avatarUrl ?? undefined,
            }
            : null,
        verb: r.verb,
        target: r.target,
        href: r.href ?? undefined,
        timestamp: r.createdAt.toISOString(),
        context: r.context ?? r.project?.name ?? undefined,
        kind: r.kind.replace("_", "-") as ActivityItem["kind"],
        clientId: r.clientId ?? undefined,
    }))
}
