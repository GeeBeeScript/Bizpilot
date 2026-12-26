import "server-only"
import z from "zod"
import { cache } from "react"
import { Prisma } from "@/app/generated/prisma/client"
import prisma from "@/lib/prisma"
import { requireMembership } from "../auth/session"
import { assertCan } from "../auth/permissions"
import { ForbiddenError } from "@/lib/error"
import { getInitials } from "@/lib/utilitymethods"
import { ruleToGraph } from "@/lib/automation-flow"
import {
    TRIGGERS, TRIGGER_SHORT, createAutomationSchema, describeAction, ruleSchema, updateAutomationSchema,
    type AutomationAction, type RunStep, type TriggerKey,
} from "@/lib/schemas/automations"
import type { Automation, AutomationRun, AutomationSummary } from "@/types"

// Everyone in the org can view automations; changing them needs automations:manage.

const automationSelect = {
    include: { creator: { select: { id: true, name: true, initials: true, avatarUrl: true } } },
} satisfies Prisma.AutomationDefaultArgs
type automationRow = Prisma.AutomationGetPayload<typeof automationSelect>
type runRow = Prisma.AutomationRunGetPayload<object>

/** id → display name for members, projects and clients, so steps read "Notify Priya" not an id */
const orgNames = cache(async (orgId: string) => {
    const [members, projects, clients] = await Promise.all([
        prisma.membership.findMany({ where: { orgId }, select: { user: { select: { id: true, name: true } } } }),
        prisma.project.findMany({ where: { orgId }, select: { id: true, name: true } }),
        prisma.client.findMany({ where: { orgId }, select: { id: true, name: true } }),
    ])
    return Object.fromEntries([
        ...members.map((m) => [m.user.id, m.user.name]),
        ...projects.map((p) => [p.id, p.name]),
        ...clients.map((c) => [c.id, c.name]),
    ])
})

type Stats = { success: number; failed: number; lastRun?: string }

function toAutomation(row: automationRow, names: Record<string, string>, stats?: Stats): Automation {
    // A row saved before the current schema still lists; its graph is just empty
    const rule = ruleSchema.safeParse({ trigger: row.trigger, conditions: row.conditions, actions: row.actions })
    const trigger = row.trigger as TriggerKey
    const graph = rule.success ? ruleToGraph(rule.data, names) : { nodes: [], edges: [] }
    const actions = rule.success ? rule.data.actions : []
    return {
        id: row.id,
        name: row.name,
        description: row.description ?? "",
        active: row.active,
        triggerLabel: TRIGGER_SHORT[trigger] ?? row.trigger,
        triggerType: trigger.split(".")[0] as Automation["triggerType"],
        actionsSummary: actions.map((a: AutomationAction) => describeAction(a, names)),
        createdBy: {
            id: row.creator.id,
            name: row.creator.name,
            initials: row.creator.initials ?? getInitials(row.creator.name),
            avatarUrl: row.creator.avatarUrl ?? undefined,
        },
        lastRun: stats?.lastRun,
        successCount: stats?.success ?? 0,
        failureCount: stats?.failed ?? 0,
        nodes: graph.nodes,
        edges: graph.edges,
    }
}

function toRun(row: runRow): AutomationRun {
    const steps = (Array.isArray(row.steps) ? row.steps : []) as RunStep[]
    return {
        id: row.id,
        automationId: row.automationId,
        startedAt: row.startedAt.toISOString(),
        durationMs: row.finishedAt ? row.finishedAt.getTime() - row.startedAt.getTime() : 0,
        status: row.status,
        // The record that fired it, e.g. "CP-14 · Wire the claims flow"
        trigger: steps[0]?.detail ?? TRIGGERS[row.trigger as TriggerKey] ?? row.trigger,
        steps: row.error && !steps.some((s) => s.state === "failed")
            ? [...steps, { label: row.status === "skipped" ? "Skipped" : "Error", state: row.status === "skipped" ? "pending" : "failed", detail: row.error }]
            : steps,
    }
}

/** Success/failure counts and last run per automation, from the runs themselves (no counters to drift) */
async function runStats(orgId: string, automationId?: string) {
    const [counts, last] = await Promise.all([
        prisma.automationRun.groupBy({ by: ["automationId", "status"], where: { orgId, ...(automationId && { automationId }) }, _count: { _all: true } }),
        prisma.automationRun.groupBy({ by: ["automationId"], where: { orgId, ...(automationId && { automationId }) }, _max: { startedAt: true } }),
    ])
    const stats = new Map<string, Stats>()
    const get = (id: string) => stats.get(id) ?? (stats.set(id, { success: 0, failed: 0 }), stats.get(id)!)
    for (const c of counts) {
        if (c.status === "success") get(c.automationId).success = c._count._all
        if (c.status === "failed") get(c.automationId).failed = c._count._all
    }
    for (const l of last) get(l.automationId).lastRun = l._max.startedAt?.toISOString()
    return stats
}

export async function listAutomations() {
    const { activeOrgId: orgId } = await requireMembership()
    const [rows, names, stats] = await Promise.all([
        prisma.automation.findMany({ where: { orgId }, orderBy: { createdAt: "desc" }, ...automationSelect }),
        orgNames(orgId),
        runStats(orgId),
    ])
    return rows.map((r) => toAutomation(r, names, stats.get(r.id)))
}

/** Latest runs across the org (list page: latest status per card, "has failures" filter) */
export async function listRecentRuns(take = 100) {
    const { activeOrgId: orgId } = await requireMembership()
    const rows = await prisma.automationRun.findMany({ where: { orgId }, orderBy: { startedAt: "desc" }, take })
    return rows.map(toRun)
}

export const getAutomation = cache(async (id: string) => {
    const { activeOrgId: orgId } = await requireMembership()
    const row = await prisma.automation.findFirst({ where: { id, orgId }, ...automationSelect })
    if (!row) return null
    const [names, stats] = await Promise.all([orgNames(orgId), runStats(orgId, id)])
    return toAutomation(row, names, stats.get(id))
})

export async function listRuns(automationId: string) {
    const { activeOrgId: orgId } = await requireMembership()
    const rows = await prisma.automationRun.findMany({
        where: { automationId, orgId },
        orderBy: { startedAt: "desc" },
        take: 50,
    })
    return rows.map(toRun)
}

/** Every person a "Notify user" action emails must be an active member of this org */
async function assertRecipients(orgId: string, actions: AutomationAction[] | undefined) {
    const ids = [...new Set((actions ?? []).flatMap((a) => (a.type === "notify.user" ? [a.userId] : [])))]
    if (!ids.length) return
    const found = await prisma.membership.count({ where: { orgId, userId: { in: ids }, status: "active", kind: "internal" } })
    if (found !== ids.length) throw new ForbiddenError("Notify only people in this workspace")
}

export async function createAutomation(data: z.infer<typeof createAutomationSchema>) {
    const { userId, role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "automations:manage")
    await assertRecipients(orgId, data.actions)
    const row = await prisma.automation.create({
        data: {
            name: data.name,
            description: data.description || null,
            active: data.active,
            trigger: data.trigger,
            conditions: data.conditions as Prisma.InputJsonValue,
            actions: data.actions as Prisma.InputJsonValue,
            creatorId: userId,
            orgId,
        },
        select: { id: true },
    })
    return row
}

export async function updateAutomation(id: string, data: z.infer<typeof updateAutomationSchema>) {
    const { role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "automations:manage")
    await assertRecipients(orgId, data.actions)
    try {
        return await prisma.automation.update({
            where: { id, orgId },
            data: {
                ...(data.name !== undefined && { name: data.name }),
                ...(data.description !== undefined && { description: data.description || null }),
                ...(data.active !== undefined && { active: data.active }),
                ...(data.trigger !== undefined && { trigger: data.trigger }),
                ...(data.conditions !== undefined && { conditions: data.conditions as Prisma.InputJsonValue }),
                ...(data.actions !== undefined && { actions: data.actions as Prisma.InputJsonValue }),
            },
            select: { id: true },
        })
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return { error: "Not found" }
        throw error
    }
}

export async function setAutomationActive(id: string, active: boolean) {
    const { role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "automations:manage")
    const { count } = await prisma.automation.updateMany({ where: { id, orgId }, data: { active } })
    if (count === 0) return { error: "Not found" }
    return { id, active }
}

export async function deleteAutomation(id: string) {
    const { role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "automations:manage")
    // Runs go with it (onDelete: Cascade)
    const { count } = await prisma.automation.deleteMany({ where: { id, orgId } })
    if (count === 0) return { error: "Not found" }
    return { id }
}

/** Dashboard block: counts over the last 7 days, plus the latest runs */
export async function automationSummary(orgId: string): Promise<AutomationSummary> {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const [active, failedRuns, running, lastSuccess, recent] = await Promise.all([
        prisma.automation.count({ where: { orgId, active: true } }),
        prisma.automationRun.count({ where: { orgId, status: "failed", startedAt: { gte: since } } }),
        prisma.automationRun.count({ where: { orgId, status: "running" } }),
        prisma.automationRun.findFirst({ where: { orgId, status: "success" }, orderBy: { startedAt: "desc" }, select: { finishedAt: true, startedAt: true } }),
        prisma.automationRun.findMany({
            where: { orgId },
            orderBy: { startedAt: "desc" },
            take: 5,
            select: { id: true, status: true, startedAt: true, automation: { select: { name: true } } },
        }),
    ])
    return {
        active,
        failedRuns,
        awaitingRetry: running,
        lastSuccess: (lastSuccess?.finishedAt ?? lastSuccess?.startedAt)?.toISOString(),
        recent: recent.map((r) => ({ id: r.id, name: r.automation.name, status: r.status, at: r.startedAt.toISOString() })),
    }
}

/** Automations whose latest run failed in the last 7 days (dashboard "needs attention") */
export async function failingAutomations(orgId: string) {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const runs = await prisma.automationRun.findMany({
        where: { orgId, startedAt: { gte: since }, status: { in: ["success", "failed"] } },
        orderBy: { startedAt: "desc" },
        select: { automationId: true, status: true, startedAt: true, error: true, automation: { select: { name: true, ...automationSelect.include } } },
    })
    const latest = new Map<string, (typeof runs)[number]>()
    for (const r of runs) if (!latest.has(r.automationId)) latest.set(r.automationId, r)
    return [...latest.values()].filter((r) => r.status === "failed")
}
