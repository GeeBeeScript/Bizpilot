import "server-only"
import { NonRetriableError } from "inngest"
import prisma from "@/lib/prisma"
import { sendEmail } from "../email/send"
import { AutomationNotifyEmail } from "@/emails/components/AutomationNotifyEmail"
import { TRIGGERS, type AutomationAction, type TriggerKey } from "@/lib/schemas/automations"
import type { Loaded } from "./automation-loaders"
import { insertTask } from "./tasks"

export type RunContext = {
    orgId: string
    automationId: string
    automationName: string
    trigger: TriggerKey
    /** Who did the thing that fired the event (null for the overdue check) */
    actorId: string | null
    loaded: Loaded
    /** Stable per run + step, so a retried email isn't sent twice */
    idempotencyKey: string
}

const DAY = 24 * 60 * 60 * 1000

/** Active internal member of this org, or null */
function activeMember(orgId: string, userId: string) {
    return prisma.membership.findFirst({
        where: { orgId, userId, status: "active", kind: "internal" },
        select: { user: { select: { id: true, name: true, email: true } }, org: { select: { name: true } } }
    })
}

/**
 * Runs one action and returns a short line for the run history.
 * - NonRetriableError: the automation is set up wrong; retrying won't help
 * - any other error: Inngest retries the step (e.g. the email provider timed out)
 */
export async function executeAction(action: AutomationAction, ctx: RunContext): Promise<string> {
    const { orgId, loaded } = ctx

    switch (action.type) {
        case "task.create": {
            if (!loaded.ctx.projectId) throw new NonRetriableError("There's no project to add the task to")
            const assigneeId = {
                project_manager: loaded.ctx.managerId,
                assignee: loaded.ctx.assigneeId,
                actor: ctx.actorId,
            }[action.assignTo]
            if (!assigneeId) throw new NonRetriableError("No one to assign the task to (does the project have a manager?)")
            if (!(await activeMember(orgId, assigneeId))) throw new NonRetriableError("The assignee is no longer an active member")

            const now = new Date()
            const task = await insertTask(orgId, {
                projectId: loaded.ctx.projectId,
                title: action.title,
                description: `Created by the “${ctx.automationName}” automation (${loaded.ctx.label})`,
                assigneeId,
                status: "todo",
                priority: "medium",
                startDate: now,
                dueDate: new Date(now.getTime() + (action.dueInDays ?? 3) * DAY),
            })
            return `Created ${task.key}`
        }

        case "task.update": {
            if (!loaded.ctx.taskId) throw new NonRetriableError("There's no task to update")
            const { count } = await prisma.task.updateMany({
                where: { id: loaded.ctx.taskId, orgId },
                data: { status: action.status },
            })
            if (count === 0) throw new NonRetriableError("The task no longer exists")
            return `Moved to ${action.status.replace(/_/g, " ")}`
        }

        case "notify.user": {
            const member = await activeMember(orgId, action.userId)
            if (!member) throw new NonRetriableError("The person to notify is no longer an active member")
            const res = await sendEmail({
                to: member.user.email,
                subject: action.subject,
                react: (
                    <AutomationNotifyEmail
                        payload={{
                            subject: action.subject,
                            message: action.message,
                            recipientName: member.user.name,
                            orgName: member.org.name,
                            automationName: ctx.automationName,
                            triggerLabel: TRIGGERS[ctx.trigger],
                            recordLabel: loaded.ctx.label,
                            url: process.env.APP_URL ? `${process.env.APP_URL}/u/automations/${ctx.automationId}` : undefined,
                        }}
                    />
                ),
                key: ctx.idempotencyKey,
            })
            if (!res.ok) throw new Error(res.error)
            return `Emailed ${member.user.name}`
        }
    }
}
