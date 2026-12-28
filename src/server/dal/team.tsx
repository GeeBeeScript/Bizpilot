import "server-only"
import prisma from "@/lib/prisma"
import { auth } from "../../../auth"
import { requireFreshMembership, requireMembership } from "../auth/session"
import { assertCan } from "../auth/permissions"
import { ForbiddenError } from "@/lib/error"
import { inviteTokens } from "@/lib/password"
import { getInitials } from "@/lib/utilitymethods"
import { createHash } from "node:crypto"
import { logActivity } from "./activity"
import type { Invite, InviteState, TeamMember } from "@/types"
import { Kind, Roles } from "@/app/generated/prisma/client"
import { sendEmail } from "../email/send"
import { InviteEmail } from "@/emails/components/InviteEmail"

const DAY = 1000 * 60 * 60 * 24
const INVITE_TTL = 7 * DAY
/** Open tasks that count as a full load; workload % is open tasks against this */
const CAPACITY = 8

/** Business-rule failures the UI should show as-is (vs ForbiddenError for permission failures) */
export class TeamRuleError extends Error {
    constructor(message: string) {
        super(message)
        this.name = "TeamRuleError"
    }
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex")
const invitePath = (token: string) => `/invite/${token}`

/* ---------- Team list ---------- */

/** Internal members (any status) plus pending invitations, as Team page rows */
export async function listTeam(): Promise<TeamMember[]> {
    const { activeOrgId: orgId } = await requireMembership()
    const now = new Date()
    const [memberships, invites, open, overdue, projects] = await Promise.all([
        prisma.membership.findMany({
            where: { orgId, kind: "internal" },
            include: { user: { select: { id: true, name: true, email: true, initials: true, avatarUrl: true, online: true, updatedAt: true } } },
            orderBy: { createdAt: "asc" },
        }),
        prisma.invitation.findMany({
            where: { orgId, kind: "internal", status: { in: ["pending", "not_sent"] } },
            orderBy: { createdAt: "desc" },
        }),
        prisma.task.groupBy({ by: ["assigneeId"], where: { orgId, status: { not: "done" } }, _count: { _all: true } }),
        prisma.task.groupBy({ by: ["assigneeId"], where: { orgId, status: { not: "done" }, dueDate: { lt: now } }, _count: { _all: true } }),
        prisma.project.findMany({ where: { orgId, status: "active" }, select: { managerId: true, team: { select: { id: true } } } }),
    ])
    const openBy = new Map(open.map((g) => [g.assigneeId, g._count._all]))
    const overdueBy = new Map(overdue.map((g) => [g.assigneeId, g._count._all]))
    const projectsFor = (userId: string) =>
        projects.filter((p) => p.managerId === userId || p.team.some((t) => t.id === userId)).length

    const members: TeamMember[] = memberships.map((m) => {
        const openTasks = openBy.get(m.userId) ?? 0
        return {
            id: m.userId,
            name: m.user.name,
            email: m.user.email,
            initials: m.user.initials ?? getInitials(m.user.name),
            avatarUrl: m.user.avatarUrl ?? undefined,
            online: m.user.online ?? false,
            role: m.role,
            memberRole: m.role,
            status: m.status === "active" ? "active" : "deactivated",
            activeProjects: projectsFor(m.userId),
            openTasks,
            overdueTasks: overdueBy.get(m.userId) ?? 0,
            workload: Math.round((openTasks / CAPACITY) * 100),
            // Approximation until real presence/session tracking exists
            lastActive: m.user.updatedAt.toISOString(),
        }
    })

    const pending: TeamMember[] = invites.map((i) => ({
        id: `invite_${i.id}`,
        inviteId: i.id,
        inviteExpired: i.expiresAt < now,
        name: i.email,
        email: i.email,
        initials: getInitials(i.email.split("@")[0].replace(/[._-]+/g, " ")),
        memberRole: i.roles,
        status: "invited",
        activeProjects: 0,
        openTasks: 0,
        overdueTasks: 0,
        workload: 0,
        lastActive: i.createdAt.toISOString(),
    }))

    return [...members, ...pending]
}

/* ---------- Invitations (internal team only; client/contact invites are C6) ---------- */

/** Only owners can grant owner */
const assertCanGrant = (actor: Roles, role: Roles) => {
    if (role === "owner" && actor !== "owner") throw new ForbiddenError("Only an owner can grant the owner role")
}

/**
 * Creates a pending invitation and returns the invite link path ONCE (only the hash is stored).
 * C1: email the link instead of returning it for copy/paste.
 */
export async function createInvite(data: { email: string; role: Roles; message?: string, kind: Kind, clientId?: string }) {
    const { userId, activeOrgId: orgId, role: actor } = await requireFreshMembership()
    assertCan(actor, "member:manage")
    assertCanGrant(actor, data.role)
    const email = data.email.trim().toLowerCase()

    const [member, pending] = await Promise.all([
        prisma.membership.findFirst({ where: { orgId, status: "active", user: { email } }, select: { id: true } }),
        prisma.invitation.findFirst({ where: { orgId, email, status: "pending", expiresAt: { gt: new Date() } }, select: { id: true } }),
    ])
    if (member) throw new TeamRuleError(`${email} is already a member`)
    // A client invite must point at a client in this org, or it would grant access elsewhere
    if (data.kind === "client") {
        const client = data.clientId && await prisma.client.findFirst({ where: { id: data.clientId, orgId }, select: { id: true } })
        if (!client) throw new TeamRuleError("That client doesn't exist")
    }
    if (pending) throw new TeamRuleError(`${email} already has a pending invitation. Resend it instead`)

    const { token, tokenHash } = inviteTokens()
    const invite = await prisma.invitation.create({
        data: {
            inviterId: userId,
            orgId,
            email,
            kind: data.kind,
            roles: data.role,
            message: data.message,
            clientId: data.clientId ?? null,
            tokenHash,
            status: "pending",
            expiresAt: new Date(Date.now() + INVITE_TTL),
        },
        select: { 
            id: true, 
            inviter: { select: { name: true } },
            org: { select: { name: true } },
            email: true, 
            roles: true,
            message: true,
            tokenHash: true,
            expiresAt: true,
         },
    })

    const invitePayload = {
        orgName: invite.org.name,
        inviterName: invite.inviter.name,
        role: invite.roles,
        message: invite.message ?? undefined,
        url: `${process.env.APP_URL}/invite/${token}`,
        expiresAt: invite.expiresAt.toISOString(),
    }
    const res = await sendEmail({
        to: process.env.EMAIL_DEV_TO ?? invite.email,
        subject: `Invitation to join ${invite.org.name}`,
        react: <InviteEmail payload={invitePayload}/>,
        key: `${process.env.APP_URL}/invite/${invite.id}/${invite.tokenHash.slice(0, 16)}`
    })

    await logActivity({ orgId, actorId: userId, verb: "invited", target: email, kind: "assign", href: "/u/team", context: `As ${data.role}` })
    return { id: invite.id, path: invitePath(token), emailed: res.ok }
}

/** New token + fresh expiry; the previous link stops working */
export async function resendInvite(id: string) {
    const { activeOrgId: orgId, role } = await requireFreshMembership()
    assertCan(role, "member:manage")
    const { token, tokenHash } = inviteTokens()
    const row = await prisma.invitation.update({
        where: { id, orgId, status: { in: ["pending", "not_sent"] } },
        data: { tokenHash, status: "pending", expiresAt: new Date(Date.now() + INVITE_TTL) },
        select: { 
            id: true, 
            inviter: { select: { name: true } },
            org: { select: { name: true } },
            email: true, 
            roles: true,
            message: true,
            tokenHash: true,
            expiresAt: true,
         },
    })
    const invitePayload = {
        orgName: row.org.name,
        inviterName: row.inviter.name,
        role: row.roles,
        message: row.message ?? undefined,
        url: `${process.env.APP_URL}/invite/${token}`,
        expiresAt: row.expiresAt.toISOString()
    }

    const res = await sendEmail({
        to: process.env.EMAIL_DEV_TO ?? row.email,
        subject: `Invitation to join ${row.org.name}'s workspace`,
        react: <InviteEmail payload={invitePayload} />,
        key: `${process.env.APP_URL}/invite/${row.id}/${tokenHash.slice(0, 16)}`
    },
    )
    
    return { id, path: invitePath(token), emailed: res.ok }
}

export async function revokeInvite(id: string) {
    const { activeOrgId: orgId, role } = await requireFreshMembership()
    assertCan(role, "member:manage")
    const { count } = await prisma.invitation.updateMany({
        where: { id, orgId, status: { in: ["pending", "not_sent"] } },
        data: { status: "revoked" },
    })
    if (count === 0) throw new TeamRuleError("This invitation is no longer pending")
}

/* ---------- Member management ---------- */

/** Loads the target membership and applies the shared rules for changing someone else */
const targetMembership = async (orgId: string, actorId: string, actor: Roles, userId: string) => {
    if (userId === actorId) throw new TeamRuleError("You can't change your own membership")
    const target = await prisma.membership.findUnique({
        where: { userId_orgId: { userId, orgId } },
        select: { id: true, role: true, status: true, kind: true },
    })
    if (!target || target.kind !== "internal") throw new TeamRuleError("Member not found")
    if (target.role === "owner" && actor !== "owner") throw new ForbiddenError("Only an owner can change another owner")
    return target
}

export async function changeMemberRole(userId: string, role: Roles) {
    const { userId: actorId, activeOrgId: orgId, role: actor } = await requireFreshMembership()
    assertCan(actor, "role:manage")
    assertCanGrant(actor, role)
    const target = await targetMembership(orgId, actorId, actor, userId)
    if (target.role === role) return
    await prisma.$transaction(async (tx) => {
        await tx.membership.update({ where: { id: target.id }, data: { role } })
        // Never leave the org without an active owner
        const owners = await tx.membership.count({ where: { orgId, role: "owner", status: "active" } })
        if (owners === 0) throw new TeamRuleError("The organization needs at least one owner")
    })
    // Takes effect for the target within ~5 min (JWT re-check); privileged actions use requireFreshMembership
}

export async function setMemberStatus(userId: string, status: "active" | "inactive") {
    const { userId: actorId, activeOrgId: orgId, role: actor } = await requireFreshMembership()
    assertCan(actor, "member:manage")
    const target = await targetMembership(orgId, actorId, actor, userId)
    if (target.status === status) return
    await prisma.$transaction(async (tx) => {
        // Deactivate, never delete: tasks keep their assignee and history stays intact
        await tx.membership.update({ where: { id: target.id }, data: { status } })
        const owners = await tx.membership.count({ where: { orgId, role: "owner", status: "active" } })
        if (owners === 0) throw new TeamRuleError("The organization needs at least one owner")
    })
}

/* ---------- Invite landing + acceptance (public: the invitee isn't a member yet) ---------- */

export async function getInviteByToken(token: string): Promise<Invite | null> {
    if (!token || token.length > 200) return null
    const row = await prisma.invitation.findUnique({
        where: { tokenHash: hashToken(token) },
        include: {
            inviter: { select: { id: true, name: true, initials: true, avatarUrl: true } },
            org: { select: { id: true, name: true, initials: true } },
            client: { select: { id: true, name: true, initials: true, tone: true } },
        },
    })
    if (!row) return null
    // A client invite without its client can't grant anything
    if (row.kind === "client" && !row.client) return null
    const state: InviteState =
        row.status === "accepted" ? "accepted"
            : row.status === "revoked" || row.status === "rejected" ? "revoked"
                : row.expiresAt < new Date() ? "expired"
                    : "pending"
    return {
        token,
        kind: row.kind === "client" ? "client" : "team",
        client: row.client ?? undefined,
        state,
        email: row.email,
        inviter: {
            id: row.inviter.id,
            name: row.inviter.name,
            initials: row.inviter.initials ?? getInitials(row.inviter.name),
            avatarUrl: row.inviter.avatarUrl ?? undefined,
        },
        organization: { id: row.org.id, name: row.org.name, initials: row.org.initials, plan: "" },
        role: row.roles,
        message: row.message ?? undefined,
        sentAt: row.updatedAt.toISOString(),
        expiresAt: row.expiresAt.toISOString(),
    }
}

/**
 * Accepts as the signed-in user. Returns the org id to switch the session to.
 * The conditional updateMany makes the link single-use even with concurrent accepts.
 */
export async function acceptInvite(token: string) {
    const session = await auth()
    const userId = session?.user?.id
    if (!userId) throw new ForbiddenError("Sign in to accept this invitation")
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } })
    const tokenHash = hashToken(token)
    const invite = await prisma.invitation.findUnique({ where: { tokenHash }, select: { id: true, email: true, orgId: true, roles: true, kind: true, clientId: true } })
    if (!invite || (invite.kind === "client" && !invite.clientId)) throw new TeamRuleError("This invitation link isn't valid")
    // The link may be forwarded: only the invited address can use it
    if (!user || user.email.toLowerCase() !== invite.email.toLowerCase())
        throw new TeamRuleError(`This invitation was sent to ${invite.email}. Sign in with that address to accept it`)

    await prisma.$transaction(async (tx) => {
        const { count } = await tx.invitation.updateMany({
            where: { id: invite.id, status: "pending", expiresAt: { gt: new Date() } },
            data: { status: "accepted", acceptedAt: new Date() },
        })
        if (count === 0) throw new TeamRuleError("This invitation has expired or was already used")
        await tx.membership.upsert({
            where: { userId_orgId: { userId, orgId: invite.orgId } },
            create: { userId, orgId: invite.orgId, role: invite.roles, status: "active", kind: invite.kind, clientId: invite.clientId },
            update: { role: invite.roles, status: "active", kind: invite.kind, clientId: invite.clientId },
        })
        // Invited users skip creating their own organization
        await tx.user.update({ where: { id: userId }, data: { isOnboardCompleted: true } })
    })
    if (invite.kind === "client")
        await logActivity({ orgId: invite.orgId, actorId: userId, verb: "joined the client portal", target: "", kind: "create", clientId: invite.clientId ?? undefined, href: `/u/clients/${invite.clientId}` })
    else
        await logActivity({ orgId: invite.orgId, actorId: userId, verb: "joined the team as", target: invite.roles, kind: "create", href: "/u/team" })
    return { orgId: invite.orgId, kind: invite.kind }
}
