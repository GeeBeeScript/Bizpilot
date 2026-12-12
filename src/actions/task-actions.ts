"use server"

import { TaskStatus } from "@/app/generated/prisma/enums"
import { paths } from "@/app/paths"
import { ForbiddenError } from "@/lib/error"
import { createTaskSchema, updateTaskSchema } from "@/lib/schemas/task"
import { createTask, deleteTask, setTaskStatus, updateTask } from "@/server/dal/tasks"
import { revalidatePath } from "next/cache"
import { unstable_rethrow } from "next/navigation"
import z from "zod"

export const createTaskAction = async(projectId: string, input: unknown) => {
    const parsed = createTaskSchema.safeParse(input)
    const parsedId = z.string().min(2).max(100).safeParse(projectId)
    if (!parsed.success || !parsedId.success) return { error: "Invalid input" }
    try {
        const task = await createTask(parsedId.data, parsed.data)
        revalidatePath(paths.product.taskPage())
        return task
    } catch(error) {
        unstable_rethrow(error)
        if (error instanceof ForbiddenError) return { error: error.message }
        return { error: "Not allowed" }
    }
}

export const updateTaskAction = async (id: string, projectId: string, input: unknown) => {
    const parsedId = z.string().min(2).max(100).safeParse(id)
    const parsedProjectId = z.string().min(2).max(100).safeParse(projectId)
    const parsed = updateTaskSchema.safeParse(input)
    if (!parsedId.success || !parsedProjectId.success || !parsed.success) return { error: "Invalid input" }
    try {
        const task = await updateTask(parsedId.data, parsedProjectId.data, parsed.data)
        revalidatePath(paths.product.taskPage())
        return task
    } catch(error) {
        unstable_rethrow(error)
        if (error instanceof ForbiddenError) return { error: error.message }
        return { error: "Not allowed" }
    }
}

export const setTaskStatusAction = async (id: string, status: TaskStatus) => {
    const parsedId = z.string().min(2).max(100).safeParse(id)
    const parsedStatus = z.enum(TaskStatus).safeParse(status)
    if (!parsedId.success || !parsedStatus.success ) return { error: "Invalid input" }
    try {
        const task = await setTaskStatus(parsedId.data, parsedStatus.data)
        revalidatePath(paths.product.taskPage())
        return task
    } catch(error) {
        unstable_rethrow(error)
        if (error instanceof ForbiddenError) return { error: error.message }
        return { error: "Not allowed" }
    }
}

export const deleteTaskAction = async (id: string, projectId: string) => {
    const parsedId = z.string().min(2).max(100).safeParse(id)
    const parsedProjectId = z.string().min(2).max(100).safeParse(projectId)
    if (!parsedId.success || !parsedProjectId.success ) return { error: "Invalid input" }
    try {
        const task = await deleteTask(parsedId.data, parsedProjectId.data)
        revalidatePath(paths.product.taskPage())
        return task
    } catch(error) {
        unstable_rethrow(error)
        if (error instanceof ForbiddenError) return { error: error.message }
        return { error: "Not allowed" }
    }
}

