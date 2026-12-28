"use server"

import { cookies } from "next/headers"
import { redirect, unstable_rethrow } from "next/navigation"
import { revalidatePath } from "next/cache"
import z from "zod"
import { signIn, signOut, unstable_update } from "../../auth"
import { Roles } from "@/app/generated/prisma/enums"
import { ForbiddenError } from "@/lib/error"
import { INVITE_COOKIE } from "@/lib/constants"
import { authPaths, paths } from "@/app/paths"
import {
    TeamRuleError,
    acceptInvite,
    changeMemberRole,
    createInvite,
    resendInvite,
    revokeInvite,
    setMemberStatus,
} from "@/server/dal/team"

const idSchema = z.string().min(2).max(100)
const tokenSchema = z.string().min(20).max(200)
const createInviteSchema = z.object({
    email: z.email().max(100),
    role: z.enum(Roles),
    message: z.string().trim().max(500).optional(),
})

/** Expected failures carry a message for the user; anything else stays generic */
const fail = (error: unknown) => {
    unstable_rethrow(error)
    if (error instanceof ForbiddenError || error instanceof TeamRuleError) return { error: error.message }
    console.error(error)
    return { error: "Something went wrong. Try again." }
}

const TEAM = "/u/team"

export const createInviteAction = async (input: unknown) => {
    const parsed = createInviteSchema.safeParse(input)
    if (!parsed.success) return { error: "Enter a valid email and role" }
    try {
        const res = await createInvite({ ...parsed.data, kind: "internal" })
        revalidatePath(TEAM)
        return res
    } catch (error) {
        return fail(error)
    }
}

const portalInviteSchema = z.object({ email: z.email().max(100), clientId: idSchema })

/** Invite a client contact to that client's portal */
export const createPortalInviteAction = async (input: unknown) => {
    const parsed = portalInviteSchema.safeParse(input)
    if (!parsed.success) return { error: "Enter a valid email" }
    try {
        const res = await createInvite({ email: parsed.data.email, role: "member", kind: "client", clientId: parsed.data.clientId })
        revalidatePath(`/u/clients/${parsed.data.clientId}`)
        return res
    } catch (error) {
        return fail(error)
    }
}

export const resendInviteAction = async (id: unknown) => {
    const parsed = idSchema.safeParse(id)
    if (!parsed.success) return { error: "Invalid invitation" }
    try {
        const res = await resendInvite(parsed.data)
        revalidatePath(TEAM)
        return res
    } catch (error) {
        return fail(error)
    }
}

export const revokeInviteAction = async (id: unknown) => {
    const parsed = idSchema.safeParse(id)
    if (!parsed.success) return { error: "Invalid invitation" }
    try {
        await revokeInvite(parsed.data)
        revalidatePath(TEAM)
        return { ok: true as const }
    } catch (error) {
        return fail(error)
    }
}

export const changeMemberRoleAction = async (userId: unknown, role: unknown) => {
    const parsedId = idSchema.safeParse(userId)
    const parsedRole = z.enum(Roles).safeParse(role)
    if (!parsedId.success || !parsedRole.success) return { error: "Invalid input" }
    try {
        await changeMemberRole(parsedId.data, parsedRole.data)
        revalidatePath(TEAM)
        return { ok: true as const }
    } catch (error) {
        return fail(error)
    }
}

export const setMemberStatusAction = async (userId: unknown, status: unknown) => {
    const parsedId = idSchema.safeParse(userId)
    const parsedStatus = z.enum(["active", "inactive"]).safeParse(status)
    if (!parsedId.success || !parsedStatus.success) return { error: "Invalid input" }
    try {
        await setMemberStatus(parsedId.data, parsedStatus.data)
        revalidatePath(TEAM)
        return { ok: true as const }
    } catch (error) {
        return fail(error)
    }
}

/* ---------- Invite landing ---------- */

const rememberInvite = async (token: string) =>
    (await cookies()).set(INVITE_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60,
    })

/** Signed-out invitee: remember the invite, then go through signup/login (which return to the invite) */
export const startInviteAuth = async (token: unknown, mode: unknown) => {
    const parsedToken = tokenSchema.safeParse(token)
    const parsedMode = z.enum(["signup", "login"]).safeParse(mode)
    if (!parsedToken.success || !parsedMode.success) return { error: "Invalid invitation" }
    await rememberInvite(parsedToken.data)
    redirect(parsedMode.data === "signup" ? authPaths.signupPage() : authPaths.loginPage())
}

export const startInviteGoogle = async (token: unknown) => {
    const parsed = tokenSchema.safeParse(token)
    if (!parsed.success) return { error: "Invalid invitation" }
    await rememberInvite(parsed.data)
    await signIn("google", { redirectTo: `/invite/${parsed.data}` })
}

/** Signed in with the wrong account: sign out, keeping the invite for the next sign-in */
export const signOutForInvite = async (token: unknown) => {
    const parsed = tokenSchema.safeParse(token)
    if (!parsed.success) return { error: "Invalid invitation" }
    await rememberInvite(parsed.data)
    await signOut({ redirectTo: authPaths.loginPage() })
}

export const acceptInviteAction = async (token: unknown) => {
    const parsed = tokenSchema.safeParse(token)
    if (!parsed.success) return { error: "Invalid invitation" }
    let orgId: string
    let kind: "internal" | "client"
    try {
        ;({ orgId, kind } = await acceptInvite(parsed.data))
    } catch (error) {
        return fail(error)
    }
    ;(await cookies()).delete(INVITE_COOKIE)
    // Switch the session to the org just joined
    await unstable_update({ user: { activeOrgId: orgId } })
    redirect(kind === "client" ? "/portal" : paths.product.productPage())
}
