import "server-only"

import z from "zod"
import { assertCan } from "../auth/permissions"
import { requireMembership } from "../auth/session"
import prisma from "@/lib/prisma"
import { createMilestoneSchema, updateMilestoneSchema } from "@/lib/schemas/milestones"
import { notFound } from "next/navigation"
import { ForbiddenError } from "@/lib/error"
import { Prisma } from "@/app/generated/prisma/client"

export async function createMilestone(projectId: string, data: z.infer<typeof createMilestoneSchema>) {
    const { role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "milestone:create")
    await validateProject(projectId, orgId)
    const { name, date, status } = data
    const row = await prisma.milestone.create({
        data: {
            name,
            date,
            status,
            orgId,
            projectId
        }
    })
    return row
}

export async function updateMilestone(id: string, projectId: string, data: z.infer<typeof updateMilestoneSchema>) {
    const { role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "milestone:create")
    await validateProject(projectId, orgId)
    try {
        const milestone = await prisma.milestone.update({
        where: { id, projectId, orgId },
        data: data
        })
        return milestone
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") notFound()
        throw error
    }
}

export async function deleteMilestone(id: string) {
    const { role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "milestone:create")
    const row = await prisma.milestone.findFirst({
        where: { id, orgId }
    })
    if (!row) notFound()
    await validateProject(row.projectId, orgId )
    const deletion = await prisma.milestone.delete({
        where: { id, orgId }
    })
    return deletion
}

async function validateProject(projectId: string, orgId: string) {
    const project = await prisma.project.findFirst({
        where: { id: projectId, orgId }
    })
    if (!project) throw new ForbiddenError()
    return project
}