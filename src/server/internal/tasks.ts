import "server-only"
import prisma from "@/lib/prisma"
import type { Priority, TaskStatus } from "@/app/generated/prisma/enums"

export type InsertTaskData = {
    projectId: string
    title: string
    description?: string
    assigneeId: string
    status: TaskStatus
    priority: Priority
    startDate: Date
    dueDate: Date
    comments?: number
    attachments?: number
}

/**
 * Numbers the task and creates it in one transaction. The UPDATE takes a row lock on the
 * project, so concurrent creates queue up and each one gets the next taskSeq (no duplicate keys).
 * No session here: callers check permissions and that the project and assignee belong to orgId.
 */
export function insertTask(orgId: string, data: InsertTaskData) {
    return prisma.$transaction(async (tx) => {
        const { keyPrefix, taskSeq } = await tx.project.update({
            where: { id: data.projectId, orgId },
            data: { taskSeq: { increment: 1 } },
            select: { keyPrefix: true, taskSeq: true }
        })
        return tx.task.create({
            data: {
                ...data,
                key: `${keyPrefix}-${taskSeq}`,
                orgId,
                comments: data.comments ?? 0,
                attachments: data.attachments ?? 0,
            }
        })
    })
}
