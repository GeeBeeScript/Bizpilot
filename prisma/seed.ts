import "dotenv/config"
import { PrismaClient } from "@/app/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import type { Health, MileStoneStatus, ProjectStatus, Roles, TaskStatus } from "@/app/generated/prisma/client"
import { people } from "@/lib/mock/people"
import { clients, projects, tasks } from "@/lib/mock/workspace"
import { Person } from "@/types"
import { toKeyPrefix } from "@/lib/utilitymethods"

const env = (name: string): string => {
    const value = process.env[name]
    if (!value) throw new Error(`Seed missing: ${name} from .env`)
    return value
}

const DIRECT_URL = env("DIRECT_URL")
const OWNER_EMAIL = env("SEED_OWNER_EMAIL")
const ALLOWED_DB_USER = env("SEED_ALLOWED_DB_USER")

const dbUser = decodeURIComponent(new URL(DIRECT_URL).username)

if (dbUser !== ALLOWED_DB_USER) {
    throw new Error(`ALLOWED DB_USER and ${dbUser} do not match`)
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: DIRECT_URL }) })

const ORG = {
    cornucopia: "seed_org_cornucopia",
    labs: "seed_org_labs",
    outsider: "seed_org_outsider"
} as const 

const seedUserId = (key: string) => `seed_user_${key}`
const seedClientId = (key: string) => `seed_client_${key}`
const seedProjectId = (key: string) => `seed_project_${key}`
const seedMilestoneId = (key: string) => `seed_milestone_${key}`
const seedTaskId = (key: string) => `seed_task_${key}`


const cornucopiaStaff: Record<string, Roles> = {
    sarah: "admin",
    james: "admin",
    priya: "manager",
    maya: "manager",
    alex: "member",
    daniel: "member",
    tom: "member"
}

const membership = (userId: string, orgId: string, role: Roles) => ({
    userId,
    orgId,
    role,
    kind: "internal" as const,
    status: "active" as const,
})

const managerId = (person: Person) => seedUserId(person.id.replace("u-", ""))
const toHealth = (h: string) => h.replace("-", "_") as Health



const main = async () => {
    await prisma.$transaction(async (tx) => {
        // Invitations don't cascade with their org/inviter, so clear them first
        await tx.invitation.deleteMany({ where: { OR: [{ orgId: { in: Object.values(ORG) } }, { inviterId: { startsWith: "seed_" } }] } })
        await tx.organization.deleteMany({ where: { id: { in: Object.values(ORG) } } })
        await tx.user.deleteMany({ where: { id: { startsWith: "seed_" } } })
        await tx.client.deleteMany({ where: { id: { startsWith: "seed_"  } } })
        await tx.project.deleteMany({ where: { id: { startsWith: "seed_" } }})

        await tx.user.createMany({
            data: [
                ...Object.keys(cornucopiaStaff).map((key) => {
                    const p = people[key]
                    return { id: seedUserId(key), name: p.name, email: p.email!, initials: p.initials, isOnboardCompleted: true }
                }),
                { id: seedUserId("mitchel"), name: "Mitchel Sho", email: "mitchel@outsider.test", initials: "MS", isOnboardCompleted: true }
            ]
        })

        const me = await tx.user.upsert({
            where: { email: OWNER_EMAIL },
            update: { isOnboardCompleted: true },
            create: { email: OWNER_EMAIL, name: "Dev Owner", initials: "DO", isOnboardCompleted: true },
            select: { id: true }
        })

        await tx.organization.createMany({
            data: [
                {id: ORG.cornucopia, name: "The Cornucopia", initials: "TC", businessType: "Agency", businessSize: "11-50"},
                {id: ORG.labs, name: "Cornucopia Labs", initials: "CL", businessType: "Agency", businessSize: "1-10"},
                {id: ORG.outsider, name: "Outsider Studio", initials: "OS", businessType: "Agency", businessSize: "1-10"}
            ]
        })

        await tx.membership.createMany({
            data: [
                membership(me.id, ORG.cornucopia, "owner"),
                membership(me.id, ORG.labs, "member"),
                ...Object.entries(cornucopiaStaff).map(([key, role]) => membership(seedUserId(key), ORG.cornucopia, role)),
                membership(seedUserId("mitchel"), ORG.outsider, "owner")
            ]
        })

       for (const c of clients) {
        const clientId = `seed_client_${c.id}`

        await tx.client.create({
            data: {
                id: clientId,
                name: c.name,
                initials: c.initials,
                tone: c.tone,
                industry: c.industry,
                website: c.website,
                size: c.size,
                phone: c.phone,
                address: c.address,
                status: c.status,
                contractValue: c.contractValue,
                renewalDate: new Date(c.renewalDate ?? "") ?? null,
                summary: c.summary,
                orgId: ORG.cornucopia,
                health: toHealth(c.health),
                accountManagerId: managerId(c.accountManager!),
                contacts: {
                    create: c.contacts.map((ct) => ({
                        id: `seed_contact_${ct.id}`,
                        orgId: ORG.cornucopia,
                        name: ct.name,
                        initials: ct.initials,
                        title: ct.title,
                        email: ct.email,
                        phone: ct.phone,
                        isCollaborator: ct.isCollaborator,
                        active: true,
                    }))
                }
            }
        })

        await tx.client.update({
            where: { id: clientId },
            data: { primaryContactId: `seed_contact_${c.primaryContact?.id}` }
        })
       }

       await tx.client.create({
        data: { id: seedClientId("media"), name: "Media Outsider", initials: "MO", tone: "sapphire", industry: "Digital marketing", size: "100-200", status: "active", health: "on_track", orgId: ORG.outsider, contacts: { create: { 
            id: `seed_contact_dana`,
            orgId: ORG.outsider,
            name: "Dan Ariel",
            initials: "DA",
            title: "manager",
            email: "dana@gmail.com",
            isCollaborator: true,
            active: true,
         }}}
       })

       // Task keys: number each project's tasks 1..n and leave taskSeq at n, like createTask would
       const prefixes = new Map(projects.map((p) => [p.id, toKeyPrefix(p.name)]))
       const taskCount = (projectId: string) => tasks.filter((t) => t.projectId === projectId).length

       for (const p of projects) {
        await tx.project.create({
            data: {
                id: seedProjectId(p.id),
                name: p.name,
                keyPrefix: prefixes.get(p.id)!,
                taskSeq: taskCount(p.id),
                clientId: seedClientId(p.client.id),
                description: p.description,
                managerId: p.manager ? managerId(p.manager) : undefined,
                startDate: new Date(p.startDate),
                deadline: new Date(p.deadline),
                status: p.status.replace("-", "_") as ProjectStatus,
                health: p.health.replace("-", "_") as Health,
                blocker: p.blocker,
                budget: p.budget,
                spent: p.spent,
                team: {
                    connect: p.team.map((t) => ({ id: managerId(t) }))
                },
                milestones: {
                    create: p.milestones.map((m) => ({ 
                        id: `seed_ms_${m.id}_${m.date}`,
                        name: m.name,
                        date: new Date(m.date),
                        status: m.status.replace("-", "_") as MileStoneStatus,
                        orgId: ORG.cornucopia,
                     }))
                },
                orgId: ORG.cornucopia,
                clientCollaboration: p.clientCollaboration,
                priority: p.priority,
            }
        })
       }

       await tx.project.create({
        data: {
            id: seedProjectId("outsider"),
            name: "Conversion tracking",
            keyPrefix: "CT",
            taskSeq: 1,
            clientId: seedClientId("media"),
            description: "Campaign conversion tracking",
            deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 100),
            status: "planning",
            health: "at_risk",
            budget: 50000,
            spent: 2000,
            team: {
                connect: {
                    id: seedUserId("mitchel")
                }
            },
            orgId: ORG.outsider,
            clientCollaboration: true,
            priority: "medium"
        }
       })

       const seq = new Map<string, number>()
       for (const t of tasks) {
        const n = (seq.get(t.projectId) ?? 0) + 1
        seq.set(t.projectId, n)
        await tx.task.create({
            data: {
                id: seedTaskId(t.id),
                key: `${prefixes.get(t.projectId)}-${n}`,
                title: t.title,
                description: t.description,
                projectId: seedProjectId(t.projectId),
                status: t.status.replace("-", "_") as TaskStatus,
                assigneeId: managerId(t.assignee),
                orgId: ORG.cornucopia,
                startDate: t.startDate,
                dueDate: t.dueDate,
                priority: t.priority,
                comments: t.comments,
                attachments: t.attachments,
            }
        })

       }
       await tx.task.create({
            data: {
                id: seedTaskId("outsider"),
                key: "CT-1",
                title: "Setup billing",
                description: "Billing will be setup for account verification",
                projectId: seedProjectId("outsider"),
                status: "in_progress" as TaskStatus,
                assigneeId: seedUserId("mitchel"),
                orgId: ORG.outsider,
                startDate: new Date(Date.now()),
                dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
                priority: "medium",
            }
        })

    }, { maxWait: 15000, timeout: 60000 })
}

main().then(() => console.log("Seed complete")).catch((error) => {
    console.error(error)
    process.exitCode = 1
}).finally(() => prisma.$disconnect())