import "server-only"
import { requireMembership } from "../auth/session"
import prisma from "@/lib/prisma"
import { Person } from "@/types"
import { Prisma } from "@/app/generated/prisma/client"
import { getInitials } from "@/lib/utilitymethods"

type personRow = Prisma.MembershipGetPayload<typeof memberSelect>

const memberSelect = {
    include: {
        user: {
            select: { id: true, name: true, initials: true, avatarUrl: true, online: true }
        }
    }
} satisfies Prisma.MembershipDefaultArgs

export async function listMembers() {
    const { role, activeOrgId: orgId } = await requireMembership()
    const memberships = await prisma.membership.findMany({
        where: { 
            orgId,
         },
         ...memberSelect
    })
    if (memberships.length === 0) return []
    return memberships.filter(item => item.status === "active" && item.kind === "internal" && toPerson(item))
}

const toPerson = (row: personRow): Person => {
    return {
        id: row.userId,
        name: row.user.name,
        initials: row.user.initials ?? getInitials(row.user.name),
        avatarUrl: row.user.avatarUrl ?? undefined,
        role: row.role,
        online: row.user.online ?? undefined
    }
}