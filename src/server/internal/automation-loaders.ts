import "server-only"
import prisma from "@/lib/prisma"
import type { Condition, TriggerKey } from "@/lib/schemas/automations"

/**
 * What a run knows about the record that fired it, read fresh from the database:
 * - fields: the values conditions are checked against (the per-trigger whitelist)
 * - ctx: what actions need (where to add a task, who to assign it to, what to show)
 */
export type Loaded = {
    fields: Record<string, string | null>
    ctx: {
        label: string
        projectId: string | null
        taskId: string | null
        managerId: string | null
        assigneeId: string | null
    }
}

async function loadTask(id: string, orgId: string): Promise<Loaded | null> {
    const t = await prisma.task.findFirst({
        where: { id, orgId },
        select: { id: true, key: true, title: true, priority: true, assigneeId: true, projectId: true, project: { select: { managerId: true } } }
    })
    if (!t) return null
    return {
        fields: { priority: t.priority, assigneeId: t.assigneeId, projectId: t.projectId },
        ctx: { label: `${t.key} · ${t.title}`, projectId: t.projectId, taskId: t.id, managerId: t.project.managerId, assigneeId: t.assigneeId }
    }
}

async function loadClient(id: string, orgId: string): Promise<Loaded | null> {
    const c = await prisma.client.findFirst({
        where: { id, orgId },
        select: { name: true, industry: true, status: true, health: true, accountManagerId: true }
    })
    if (!c) return null
    return {
        fields: { industry: c.industry, status: c.status, health: c.health },
        ctx: { label: c.name, projectId: null, taskId: null, managerId: c.accountManagerId, assigneeId: null }
    }
}

async function loadProject(id: string, orgId: string): Promise<Loaded | null> {
    const p = await prisma.project.findFirst({
        where: { id, orgId },
        select: { id: true, name: true, clientId: true, priority: true, health: true, managerId: true }
    })
    if (!p) return null
    return {
        fields: { clientId: p.clientId, priority: p.priority, health: p.health },
        ctx: { label: p.name, projectId: p.id, taskId: null, managerId: p.managerId, assigneeId: null }
    }
}

async function loadDocument(id: string, orgId: string): Promise<Loaded | null> {
    const d = await prisma.documentItem.findFirst({
        where: { id, orgId },
        select: { name: true, clientId: true, projectId: true, kind: true, project: { select: { managerId: true } } }
    })
    if (!d) return null
    return {
        fields: { clientId: d.clientId, projectId: d.projectId, kind: d.kind },
        ctx: { label: d.name, projectId: d.projectId, taskId: null, managerId: d.project.managerId, assigneeId: null }
    }
}

/** One loader per trigger. A trigger without a loader is a compile error. */
export const LOADERS: Record<TriggerKey, (id: string, orgId: string) => Promise<Loaded | null>> = {
    "task.completed": loadTask,
    "task.overdue": loadTask,
    "client.created": loadClient,
    "project.created": loadProject,
    "document.uploaded": loadDocument,
}

/** All conditions must match. No conditions means "always run" (every() of [] is true). */
export function matches(conditions: Condition[], fields: Loaded["fields"]) {
    return conditions.every((c) => {
        const v = fields[c.field] ?? null
        // Free-text fields (industry) compare without case, so "Insurance" matches "insurance"
        const norm = (s: string | null) => s?.trim().toLowerCase() ?? null
        if (c.op === "eq") return norm(v) === norm(c.value as string)
        if (c.op === "neq") return norm(v) !== norm(c.value as string)
        return Array.isArray(c.value) && v !== null && c.value.some((x) => norm(x) === norm(v))
    })
}
