import prisma from "@/lib/prisma";
import { inngest } from "./client";
import { sendEmail } from "../email/send";
import { TaskAssignmentEmail } from "@/emails/components/TaskAssignmentEmail";
import { cron } from "inngest";
import { deleteObject } from "../storage";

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
