import "server-only"
import { Prisma } from "@/app/generated/prisma/client"
import prisma from "@/lib/prisma"
import type { RunStep, TriggerKey } from "@/lib/schemas/automations"

// Used by jobs only: there's no session, so every helper takes orgId and scopes by it.

export function listActiveAutomationIds(orgId: string, trigger: TriggerKey) {
    return prisma.automation.findMany({
        where: { orgId, trigger, active: true },
        select: { id: true }
    })
}

/** The stored rule of an *active* automation, or null (deleted or switched off since the event) */
export function loadRule(id: string, orgId: string) {
    return prisma.automation.findFirst({
        where: { id, orgId, active: true },
        select: { name: true, trigger: true, conditions: true, actions: true }
    })
}

/**
 * Claims the run. The unique (automationId, eventId) pair makes a second delivery of the same
 * event fail with P2002, so it returns null and the caller stops without running anything.
 */
export async function openRun(d: { automationId: string, orgId: string, eventId: string, trigger: string }) {
    try {
        return await prisma.automationRun.create({
            data: { ...d, status: "running", steps: [] },
            select: { id: true }
        })
    } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return null
        throw e
    }
}

export function closeRun(id: string, status: "success" | "failed" | "skipped", steps: RunStep[], error?: string) {
    return prisma.automationRun.update({
        where: { id },
        data: { status, steps, error, finishedAt: new Date() }
    })
}

/** After all retries failed. Found by the unique pair, since onFailure doesn't have the run id */
export function failRun(automationId: string, eventId: string, error: string) {
    return prisma.automationRun.updateMany({
        where: { automationId, eventId, status: "running" },
        data: { status: "failed", error: error.slice(0, 500), finishedAt: new Date() }
    })
}
