import "server-only"
import { requireMembership } from "../auth/session"
import prisma from "@/lib/prisma"
import { notFound } from "next/navigation"
import { cache } from "react"
import { Task, TaskStatus } from "@/types"
import { Prisma, TaskStatus as dbTaskStatus } from "@/app/generated/prisma/client"
import { getInitials } from "@/lib/utilitymethods"
import z from "zod"
import { createTaskSchema, updateTaskSchema } from "@/lib/schemas/task"
import { assertCan } from "../auth/permissions"
import { logActivity } from "./activity"
import { inngest } from "../jobs/client"
import { insertTask } from "../internal/tasks"

type taskRow = Prisma.TaskGetPayload<typeof taskSelect>

/** Only on a real change to done (callers compare the status before and after). Never fails the save. */
async function sendTaskCompleted(orgId: string, taskId: string, actorId: string) {
    try {
        await inngest.send({ name: "task/completed", data: { orgId, taskId, actorId, source: "user" } })
    } catch (error) {
        console.error("[jobs] task/completed not sent", error)
    }
}

const taskSelect = {
    include: {
        project: {
            select: { id: true, name: true, client: { select: { id: true, name: true } } }
        },
        assignee: {
            select: { id: true, name: true, initials: true, avatarUrl: true, online: true }
        }
    }
} satisfies Prisma.TaskDefaultArgs

export async function fetchTask(id: string) {
    const { activeOrgId: orgId } = await requireMembership()
    const row = await prisma.task.findFirst({
        where: { id, orgId },
        ...taskSelect
    })
    if (!row) return notFound()
    return toTask(row)
}
export const getTask = cache(fetchTask)

export const toTask = (row: taskRow): Task => {
    return {
        id: row.id,
        key: row.key,
        title: row.title,
        description: row.description ?? undefined,
        projectId: row.projectId,
        projectName: row.project.name,
        clientName: row.project.client.name,
        assignee: {
            id: row.assignee.id,
            name: row.assignee.name,
            initials: row.assignee.initials ?? getInitials(row.assignee.name),
            avatarUrl: row.assignee.avatarUrl ?? undefined,
            online: row.assignee.online ?? false
        },
        status: row.status.replace("_", "-") as TaskStatus,
        priority: row.priority,
        startDate: row.startDate.toISOString(),
        dueDate: row.dueDate.toISOString(),
        comments: row.comments ?? 0,
        attachments: row.attachments ?? 0,
        dependencies: 0
    }
}

export async function listTasks(projectId?: string, assigneeId?: string, clientId?: string) {
    const { activeOrgId: orgId } = await requireMembership()
    const tasks = await prisma.task.findMany({
        where: { 
            orgId,
            ...(projectId && { projectId }),
            ...(assigneeId && { assigneeId }),
            ...(clientId && { project: { clientId } })
         },
         ...taskSelect
    })
    if (tasks.length === 0) return [] 
    return tasks.map(item => toTask(item))
}

export async function createTask(projectId: string, data: z.infer<typeof createTaskSchema>) {
    const { userId, role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "task:create")
    const project = await prisma.project.findFirst({
        where: { id: projectId, orgId }
    })
    if (!project) return notFound()
    const membership = await prisma.membership.findFirst({
        where: { orgId, userId: data.assigneeId }
    })
    if (!membership) return notFound()
    const { assigneeId } = data
    // Shared with automations, so both number tasks the same way
    const task = await insertTask(orgId, { ...data, projectId })
    // After commit, so the job can find the task. A failed send never fails the create.
    try {
        await inngest.send({
            name: "task/assigned",
            data: { taskId: task.id, assigneeId, actorId: userId, orgId, source: "user" }
        })
    } catch (error) {
        console.error("[jobs] task/assigned not sent", error)
    }
    await logActivity({ orgId, actorId: userId, verb: "created task", target: `${task.key} · ${task.title}`, kind: "create", href: `/u/projects/${projectId}?tab=tasks`, clientId: project.clientId, projectId })
    return task
}

export async function updateTask(id: string, projectId: string, data: z.infer<typeof updateTaskSchema>) {
    const { userId, role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "task:edit")
     const project = await prisma.project.findFirst({
        where: { id: projectId, orgId }
    })
    if (!project) return notFound()
    if (data.assigneeId) {
        const membership = await prisma.membership.findFirst({
        where: { orgId, userId: data.assigneeId }
    })
    if (!membership) return notFound()
    }
    
    const before = await prisma.task.findFirst({ where: { id, orgId, projectId: project.id }, select: { status: true } })
    if (!before) return { error: "Not allowed" }

    try {
        const task = await prisma.task.update({
        where: { id, orgId, projectId: project.id },
        data: {
            ...data,
            // A new due date can become overdue again, so the hourly check may flag it again
            ...(data.dueDate && { overdueFlaggedAt: null })
        }
        })
         if (data.assigneeId) {
            try {
                await inngest.send({
                    name: "task/assigned",
                    data: {
                        taskId: task.id,
                        assigneeId: data.assigneeId,
                        actorId: userId,
                        orgId: orgId
                    }
                })
            } catch (error) {
                console.error("[jobs] task/assigned not sent", error)
            }
        }
        if (before.status !== "done" && task.status === "done") await sendTaskCompleted(orgId, task.id, userId)
        const [verb, kind] =
            data.status === "done" ? ["completed", "complete"] as const
                : data.assigneeId ? ["reassigned", "assign"] as const
                    : ["updated", "update"] as const
        await logActivity({
            orgId,
            actorId: userId,
            verb,
            target: `${task.key} · ${task.title}`,
            kind,
            href: `/u/projects/${projectId}?tab=tasks`,
            context: data.status && data.status !== "done" ? `Moved to ${data.status.replace("_", " ")}` : undefined,
            clientId: project.clientId,
            projectId,
        })
        return task
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            return { error: "Not allowed" }
        }
        throw error
    }
}

export async function setTaskStatus(id: string, status: dbTaskStatus) {
    const { userId, role, activeOrgId:orgId } = await requireMembership()
    assertCan(role, "task:edit")
    const before = await prisma.task.findFirst({ where: { id, orgId }, select: { status: true } })
    if (!before) return { error: "Not allowed" }
     try {
        const update = await prisma.task.update({
        where: { id, orgId },
        data: {
            status: status,
        }
        })
        if (before.status !== "done" && update.status === "done") await sendTaskCompleted(orgId, update.id, userId)
        return update
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            return { error: "Not allowed" }
        }
        throw error
    }
}

export async function deleteTask(id: string, projectId: string) {
    const { role, activeOrgId: orgId } = await requireMembership()
    assertCan(role, "task:delete")
    const project = await prisma.project.findFirst({
        where: { id: projectId, orgId }
    })
    if (!project) return notFound()
    try {
        const deletion = await prisma.task.delete({
            where: { id, orgId }
        })
        return deletion
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return notFound()
        throw error
    }
}
