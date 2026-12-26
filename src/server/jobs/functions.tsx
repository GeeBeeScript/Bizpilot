import prisma from "@/lib/prisma";
import { inngest } from "./client";
import { sendEmail } from "../email/send";
import { TaskAssignmentEmail } from "@/emails/components/TaskAssignmentEmail";
import { cron } from "inngest";
import { deleteObject, getObjectBytes } from "../storage";
import {
    TRIGGER_KEYS, TRIGGER_SHORT, describeAction, describeCondition, ruleSchema,
    type RunStep, type TriggerKey,
} from "@/lib/schemas/automations";
import { closeRun, failRun, listActiveAutomationIds, loadRule, openRun } from "../internal/automations";
import { LOADERS, matches } from "../internal/automation-loaders";
import { executeAction } from "../internal/automation-executors";
import { loadForIndex, replaceChunks, setDocStatus } from "../internal/document-index";
import { extractText } from "../ai/extract";
import { chunkPages } from "../ai/chunk";
import { embed } from "../ai/embed";



export const assigneeEmailDispatch = inngest.createFunction(
    { id: "assignee-email-dispatch", triggers: { event: "task/assigned" } },
    async ({ event, step }) => {
        const { taskId, assigneeId, actorId, orgId } = event.data
        if (assigneeId === actorId) return { skipped: "User and Assignee are the same" }
        const task = await prisma.task.findFirst({
            where: { id: taskId, orgId, assigneeId, status: { not: "done" } },
            select: { 
                title: true,
                description: true,
                project: { select: { name: true } },
                org: { select: { name: true } },
                startDate: true,
                dueDate: true,
                assignee: { select: { name: true, email: true } },
             }
        })
        if (!task) return { skipped: "No longer assigned" }

        const email = await step.run("task-assignment", async () => {
            const taskAssignmentPayload = {
            taskTitle: task.title,
            taskDescription: task.description ?? undefined,
            assigneeName: task.assignee.name,
            taskProjectName: task.project.name,
            orgName: task.org.name,
            startDate: task.startDate.toISOString(),
        }
        const res = await sendEmail({
            to: process.env.EMAIL_DEV_TO ?? task.assignee.email,
            subject: "You have been assigned a Task",
            react: <TaskAssignmentEmail payload={taskAssignmentPayload} />,
            key: `${process.env.APP_URL}/task-assigned/${event.id}/`
        })

        if (!res.ok) throw new Error(res.error)
        })
        return email
    }
)

export const cleanupOTP = inngest.createFunction(
    { id: "cleanup-otp", triggers: [cron("0 0 * * *")] },
    async ({ step }) => {
       const otpRun = await step.run("run-daily-otp-action", async () => {
         
                const oneDayAgo = new Date(Date.now() - (1000 * 60 * 60 * 24))
                const staleOtpObjects = await prisma.otpObject.deleteMany({
                    where: { 
                        expiresAt: {
                            lte: oneDayAgo
                        }
                    }
                })
                if (staleOtpObjects.count === 0) {
                    return { status: "No stale OTP found" }
                }
                return { status: `Successful deletion of ${staleOtpObjects.count} fields` }
    
        })

        // const inviteRun = await step.run("run-daily-invitation-action", async () => {
        //     try {
        //         const oneDayAgo = new Date(Date.now() - 1000 * 60 * 60 * 24)
        //         const staleInvitationUpdate = await prisma.invitation.updateMany({
        //             where: {
        //                 expiresAt: {
        //                     lte: oneDayAgo
        //                 }
        //             },
        //             data: { status: "revoked" }
        //         })
        //         if (staleInvitationUpdate.count === 0) return { status: "No stale invitations found" }
        //         return { status: `Successful update of ${staleInvitationUpdate.count} fields` }
        //     } catch (error: any) {
        //         if (error instanceof PrismaClientKnownRequestError && error.code === "P2025") return { error: "Not found" }
        //         return { error: error.message }
        //     } 
        // })

        return { otpRun }
    }
)

/**
 * Uploads whose browser never called completeUpload (tab closed, network died).
 * Signed PUT URLs live 5 minutes, so anything still "uploading" after an hour is dead.
 * Object first, then row: if R2 fails the step retries and the row is still there to find.
 */
export const cleanupStaleUploads = inngest.createFunction(
    { id: "cleanup-stale-uploads", triggers: [cron("0 * * * *")] },
    async ({ step }) => {
        return step.run("delete-stale-uploads", async () => {
            const cutoff = new Date(Date.now() - 1000 * 60 * 60)
            const stale = await prisma.documentItem.findMany({
                where: { status: "uploading", addedAt: { lte: cutoff } },
                select: { id: true, key: true },
                take: 100,
            })
            for (const doc of stale) {
                await deleteObject(doc.key)
                await prisma.documentItem.deleteMany({ where: { id: doc.id, status: "uploading" } })
            }
            return { removed: stale.length }
        })
    }
)

/* ---------------- C4: automations ----------------
 * Data functions send domain events after commit ("client/created"...). The dispatcher finds the
 * org's active automations for that trigger and sends one "automation/run" per match. The runner
 * claims the run (unique automationId + eventId), re-reads the rule and the record, checks the
 * conditions, then runs each action as its own retried step.
 */

/** Which field of each domain event holds the record id */
const RECORD_ID: Record<TriggerKey, string> = {
    "task.completed": "taskId",
    "task.overdue": "taskId",
    "client.created": "clientId",
    "project.created": "projectId",
    "document.uploaded": "documentId",
}

export const automationDispatcher = inngest.createFunction(
    {
        id: "automation-dispatcher",
        triggers: [
            { event: "client/created" },
            { event: "project/created" },
            { event: "task/completed" },
            { event: "task/overdue" },
            { event: "document/uploaded" },
        ],
    },
    async ({ event, step }) => {
        // Loop guard: changes made by an automation never start another automation
        if (event.data.source === "automation") return { skipped: "Started by an automation" }
        const trigger = event.name.replace("/", ".") as TriggerKey
        if (!TRIGGER_KEYS.includes(trigger)) return { skipped: `Unknown trigger ${event.name}` }

        const { orgId, actorId } = event.data
        const recordId: string | undefined = event.data[RECORD_ID[trigger]]
        if (!orgId || !recordId) return { skipped: "Event is missing orgId or the record id" }

        const matched = await step.run("find-automations", () => listActiveAutomationIds(orgId, trigger))
        if (matched.length === 0) return { matched: 0 }

        // sourceEventId stays the same however many times this event is delivered: the runner's dedupe key
        await step.sendEvent("fan-out", matched.map((a) => ({
            name: "automation/run",
            data: { automationId: a.id, orgId, trigger, recordId, actorId: actorId ?? null, sourceEventId: event.id },
        })))
        return { matched: matched.length }
    }
)

export const automationRunner = inngest.createFunction(
    {
        id: "automation-runner",
        triggers: { event: "automation/run" },
        retries: 3,
        // Safety net for errors outside an action step (the database was down, say)
        onFailure: async ({ event, error }) => {
            const { automationId, sourceEventId } = event.data.event.data
            await failRun(automationId, sourceEventId, error.message)
        },
    },
    async ({ event, step }) => {
        const { automationId, orgId, recordId, actorId, sourceEventId } = event.data
        const trigger = event.data.trigger as TriggerKey

        const run = await step.run("open-run", () => openRun({ automationId, orgId, eventId: sourceEventId, trigger }))
        if (!run) return { skipped: "Already ran for this event" }

        const skip = (reason: string, steps: RunStep[] = []) =>
            step.run("close-skipped", () => closeRun(run.id, "skipped", steps, reason)).then(() => ({ skipped: reason }))

        // The rule as it is now (it may have been edited or switched off since the event)
        const stored = await step.run("load-rule", () => loadRule(automationId, orgId))
        if (!stored) return skip("The automation was switched off or deleted")
        const rule = ruleSchema.safeParse(stored)
        if (!rule.success) return skip("The saved rule is no longer valid. Open it in the builder and save it again")

        // The record as it is now, not as it was in the event
        const loaded = await step.run("load-record", () => LOADERS[trigger](recordId, orgId))
        const steps: RunStep[] = [{ label: TRIGGER_SHORT[trigger], state: "done", detail: loaded?.ctx.label }]
        if (!loaded) return skip("The record no longer exists", steps)

        if (rule.data.conditions.length) {
            const ok = matches(rule.data.conditions, loaded.fields)
            steps.push({
                label: ok ? "Conditions matched" : "Conditions not met",
                state: ok ? "done" : "failed",
                detail: rule.data.conditions.map((c) => describeCondition(c)).join(" · "),
            })
            if (!ok) return skip("Conditions not met", steps)
        }

        const actions = rule.data.actions
        for (const [i, action] of actions.entries()) {
            try {
                // Each action is its own step: retried alone, and never repeated once it succeeded
                const detail = await step.run(`action-${i}-${action.type}`, () =>
                    executeAction(action, {
                        orgId, automationId, automationName: stored.name, trigger, actorId, loaded,
                        idempotencyKey: `automation-${run.id}-${i}`,
                    })
                )
                steps.push({ label: describeAction(action), state: "done", detail })
            } catch (error) {
                // Retries used up (or a NonRetriableError): record which step failed and stop
                const message = error instanceof Error ? error.message : "Step failed"
                steps.push({ label: describeAction(action), state: "failed", detail: message })
                actions.slice(i + 1).forEach((a) => steps.push({ label: describeAction(a), state: "pending" }))
                await step.run("close-failed", () => closeRun(run.id, "failed", steps, message))
                return { failed: message }
            }
        }

        await step.run("close-success", () => closeRun(run.id, "success", steps))
        return { success: steps.length }
    }
)

/**
 * Hourly: flags tasks that just became overdue and sends task/overdue once per task.
 * updateManyAndReturn flags and returns in one statement, so overlapping runs never
 * claim the same task twice. Changing a task's due date clears the flag (dal/tasks.ts).
 */
export const flagOverdueTasks = inngest.createFunction(
    { id: "flag-overdue-tasks", triggers: [cron("0 * * * *")] },
    async ({ step }) => {
        const flagged = await step.run("claim-overdue", () =>
            prisma.task.updateManyAndReturn({
                where: { dueDate: { lt: new Date() }, status: { not: "done" }, overdueFlaggedAt: null },
                data: { overdueFlaggedAt: new Date() },
                select: { id: true, orgId: true },
            })
        )
        if (flagged.length === 0) return { flagged: 0 }
        await step.sendEvent("overdue-events", flagged.map((t) => ({
            name: "task/overdue",
            data: { orgId: t.orgId, taskId: t.id, actorId: null, source: "system" },
        })))
        return { flagged: flagged.length }
    }
)

export const indexDocument = inngest.createFunction(
{
  id: "index-document",
  triggers: { event: "document/uploaded" },
  retries: 3,
  concurrency: { 
    limit: 2,
    key: "event.data.orgId"
   },
   onFailure: async ({ event }) => {
    const { documentId, orgId } = event.data.event.data
    await setDocStatus(documentId, orgId, "failed")
   }  
},
    async ({ event, step }) => {
        const { documentId, orgId } = event.data

        const doc = await step.run("load", () => loadForIndex(documentId, orgId))
        if (!doc) return {
            skipped: "Document was not deleted"
        }
        if (!["pdf", "docx"].includes(doc.kind)) {
            return { skipped: `Not indexing ${doc.kind} files` }
        }

        await step.run("mark-indexing", () => setDocStatus(doc.id, orgId, "indexing"))

        const chunks = await step.run("extract", async () => {
            const bytes = await getObjectBytes(doc.key)
            const pages = await extractText(bytes, doc.kind)
            return chunkPages(pages).slice(0, 400)
        })

        if (chunks.length === 0) {
            await step.run("mark-ready-empty", () => setDocStatus(doc.id, orgId, "ready", false))
            return { indexed: 0 }
        }

        const count = await step.run("embed-and-save", async () => {
            const vectors = await embed(chunks.map((c) => c.content))
            return replaceChunks(doc, chunks, vectors)
        })

        await step.run("mark-ready", async () => {
            return await setDocStatus(doc.id, orgId, "ready", true)
        })
        return { indexed: count }
    }
)