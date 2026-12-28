import { cookies } from "next/headers"
import "server-only"
import { auth } from "../../../auth"
import { redirect } from "next/navigation"
import { cache } from "react"
import { authPaths, paths } from "@/app/paths"
import prisma from "@/lib/prisma"
import { ForbiddenError } from "@/lib/error"

export const requireMembership = cache(async () => {
    const session = await auth()
    const user = session?.user
    if (!user?.id) redirect(authPaths.loginPage())
    if (!user.activeOrgId || !user.role || !user.kind) redirect(paths.app.onboardingPage())
    // Every internal DAL goes through here, so client contacts can never read workspace data
    if (user.kind !== "internal") redirect("/portal")
    return {
        userId: user.id,
        activeOrgId: user.activeOrgId,
        role: user.role,
        kind: user.kind
    }
})

/**
 * The portal's guard: a signed-in client contact and the one client they belong to.
 * clientId isn't in the JWT, so it's read from the membership (once per request).
 * Every portal query filters by these values, never by ids from the URL alone.
 */
export const requireClientViewer = cache(async () => {
    const session = await auth()
    const user = session?.user
    if (!user?.id) redirect(authPaths.loginPage())
    if (!user.activeOrgId || !user.kind) redirect(authPaths.loginPage())
    if (user.kind !== "client") redirect(paths.product.productPage())
    const membership = await prisma.membership.findUnique({
        where: { userId_orgId: { userId: user.id, orgId: user.activeOrgId } },
        select: { status: true, clientId: true },
    })
    if (!membership || membership.status !== "active" || !membership.clientId) redirect(authPaths.loginPage())
    return { userId: user.id, orgId: user.activeOrgId, clientId: membership.clientId }
})

export const requireMembershipOrNull = cache(async () => {
    const session = await auth()
    const user = session?.user
    if (!user?.id) return null
    if (!user.activeOrgId || !user.role || !user.kind) return null
    return {
        userId: user.id,
        activeOrgId: user.activeOrgId,
        role: user.role,
        kind: user.kind
    }
})

export const requireFreshMembership = async () => {
    const memberData = await requireMembership()
    const membership = await prisma.membership.findUnique({
        where: { userId_orgId: { userId: memberData.userId, orgId: memberData.activeOrgId } },
        select: { role: true, status: true }
    })
    if (!membership || membership.status !== "active") throw new ForbiddenError()
    return { ...memberData, role: membership.role }
}