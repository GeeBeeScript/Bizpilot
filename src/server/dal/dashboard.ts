import "server-only"
import { listClients } from "./clients"
import { listProjects } from "./project"
import { listTasks } from "./tasks"
import { listActivity } from "./activity"
import { getViewer } from "./viewer"
import { automationSummary, failingAutomations } from "./automations"
import { getInitials } from "@/lib/utilitymethods"
import type { AttentionItem, Deadline, Kpi, Person, Project, Task } from "@/types"

const DAY = 1000 * 60 * 60 * 24
const SOON = 14 * DAY

const daysLabel = (iso: string, now: number) => {
    const d = Math.round((new Date(iso).getTime() - now) / DAY)
    if (d < 0) return `${-d}d overdue`
    if (d === 0) return "Due today"
    return `In ${d}d`
}

const deadlineStatus = (iso: string, now: number): Deadline["status"] => {
    const t = new Date(iso).getTime()
    return t < now ? "late" : t - now < 3 * DAY ? "at-risk" : "on-track"
}

/**
 * Derived "needs attention" list. Computed on read from projects + tasks.
 * C2/C4: follow-ups, failed automations and document failures join once those systems exist.
 */
function attentionFrom(projects: Project[], tasks: Task[], fallbackOwner: Person, now: number): AttentionItem[] {
    const ownerOf = (p: Project) => p.manager ?? p.team[0] ?? fallbackOwner
    const items: AttentionItem[] = []

    for (const p of projects) {
        if (p.status !== "completed" && new Date(p.deadline).getTime() < now)
            items.push({
                id: `overdue-${p.id}`, type: "overdue-project", title: p.name, context: p.client.name, owner: ownerOf(p),
                urgency: "critical", deadline: p.deadline, deadlineLabel: daysLabel(p.deadline, now),
                action: { label: "Open project", href: `/u/projects/${p.id}` },
            })
        for (const m of p.milestones)
            if (m.status === "awaiting-approval")
                items.push({
                    id: `approval-${m.id}`, type: "approval", title: m.name, context: `${p.client.name} · ${p.name}`, owner: ownerOf(p),
                    urgency: new Date(m.date).getTime() < now ? "high" : "medium", deadline: m.date, deadlineLabel: daysLabel(m.date, now),
                    action: { label: "Open project", href: `/u/projects/${p.id}` },
                })
    }
    for (const t of tasks)
        if (t.status === "blocked")
            items.push({
                id: `blocked-${t.id}`, type: "blocked-task", title: t.title, context: `${t.clientName} · ${t.projectName}`, owner: t.assignee,
                urgency: new Date(t.dueDate).getTime() < now ? "critical" : "high", deadline: t.dueDate, deadlineLabel: daysLabel(t.dueDate, now),
                action: { label: "Unblock", href: `/u/projects/${t.projectId}?tab=board` },
            })

    const rank = { critical: 0, high: 1, medium: 2 }
    return items.sort((a, b) => rank[a.urgency] - rank[b.urgency] || +new Date(a.deadline) - +new Date(b.deadline))
}

/** Open milestones and tasks due in the next 14 days (and anything already late) */
function deadlinesFrom(projects: Project[], tasks: Task[], fallbackOwner: Person, now: number): Deadline[] {
    const out: Deadline[] = []
    for (const p of projects)
        for (const m of p.milestones)
            if (m.status !== "done" && new Date(m.date).getTime() - now < SOON)
                out.push({
                    id: `ms-${m.id}`, date: m.date, clientName: p.client.name, projectName: p.name, item: m.name,
                    kind: "milestone", owner: p.manager ?? fallbackOwner, status: deadlineStatus(m.date, now),
                })
    for (const t of tasks)
        if (t.status !== "done" && new Date(t.dueDate).getTime() - now < SOON)
            out.push({
                id: `task-${t.id}`, date: t.dueDate, clientName: t.clientName, projectName: t.projectName, item: t.title,
                kind: "task", owner: t.assignee, status: deadlineStatus(t.dueDate, now),
            })
    return out.sort((a, b) => +new Date(a.date) - +new Date(b.date)).slice(0, 12)
}

export async function getDashboard() {
    const viewer = await getViewer()
    const orgId = viewer.activeOrg.id
    const [clients, projects, tasks, activity, automation, failing] = await Promise.all([
        listClients(),
        listProjects(),
        listTasks(),
        listActivity({ take: 40 }),
        automationSummary(orgId),
        failingAutomations(orgId),
    ])
    const now = Date.now()
    const me: Person = {
        id: viewer.user.id,
        name: viewer.user.name,
        initials: viewer.user.initials,
        avatarUrl: viewer.user.avatarUrl,
    }

    const activeClients = clients.filter((c) => c.status === "active").length
    const onboarding = clients.filter((c) => c.status === "onboarding").length
    const liveProjects = projects.filter((p) => p.status !== "completed")
    const activeProjects = projects.filter((p) => p.status === "active")
    const atRisk = activeProjects.filter((p) => p.health !== "on-track").length
    const open = tasks.filter((t) => t.status !== "done")
    const overdue = open.filter((t) => new Date(t.dueDate).getTime() < now).length
    const dueThisWeek = open.filter((t) => {
        const d = new Date(t.dueDate).getTime() - now
        return d >= 0 && d < 7 * DAY
    }).length

    const kpis: Kpi[] = [
        { id: "clients", label: "Active Clients", value: String(activeClients), delta: onboarding ? `${onboarding} onboarding` : "None onboarding", trend: "flat", sentiment: "neutral", href: "/u/clients" },
        { id: "projects", label: "Active Projects", value: String(activeProjects.length), delta: atRisk ? `${atRisk} at risk` : "All on track", trend: "flat", sentiment: atRisk ? "negative" : "positive", href: "/u/projects" },
        { id: "overdue", label: "Overdue Tasks", value: String(overdue), delta: `${dueThisWeek} due this week`, trend: overdue ? "up" : "flat", sentiment: overdue ? "negative" : "positive", href: "/u/tasks" },
        // D1: revenue comes from billing; C5: AI usage from metering
        { id: "revenue", label: "Revenue (MTD)", value: "—", delta: "Connect billing to track", trend: "flat", sentiment: "neutral", href: "/u/billing" },
        { id: "ai", label: "AI Usage", value: "—", delta: "Not enabled yet", trend: "flat", sentiment: "neutral", href: "/u/billing" },
    ]

    // Automations whose latest run failed join "needs attention"
    const automationIssues: AttentionItem[] = failing.map((r) => ({
        id: `automation-${r.automationId}`, type: "automation", title: r.automation.name,
        context: r.error ?? "The last run failed",
        owner: { id: r.automation.creator.id, name: r.automation.creator.name, initials: r.automation.creator.initials ?? getInitials(r.automation.creator.name), avatarUrl: r.automation.creator.avatarUrl ?? undefined },
        urgency: "high", deadline: r.startedAt.toISOString(), deadlineLabel: "Failed",
        action: { label: "Open automation", href: `/u/automations/${r.automationId}` },
    }))

    return {
        user: me,
        kpis,
        attention: [...automationIssues, ...attentionFrom(projects, tasks, me, now)],
        projects: liveProjects.slice(0, 6),
        myTasks: open.filter((t) => t.assignee.id === me.id).sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate)),
        deadlines: deadlinesFrom(projects, tasks, me, now),
        clientActivity: activity.filter((a) => a.clientId),
        teamActivity: activity,
        clients: clients.map(({ id, name, initials, tone }) => ({ id, name, initials, tone })),
        automation,
    }
}

/** Client workspace "issues" and "deadlines" tabs reuse the dashboard derivations */
export function clientInsights(projects: Project[], tasks: Task[], fallbackOwner: Person) {
    const now = Date.now()
    return { issues: attentionFrom(projects, tasks, fallbackOwner, now), deadlines: deadlinesFrom(projects, tasks, fallbackOwner, now) }
}
