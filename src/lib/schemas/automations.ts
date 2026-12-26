import { ClientStatus, DocumentItemKind, Health, Priority, TaskStatus } from "@/app/generated/prisma/enums";
import z from "zod";

/** One line of a run's history. Matches the UI's AutomationRun["steps"] */
export type RunStep = { label: string; state: "done" | "active" | "pending" | "failed"; detail?: string }

export const TRIGGER_KEYS = [
    "task.completed",
    "task.overdue",
    "client.created",
    "project.created",
    "document.uploaded"
] as const

export type TriggerKey = (typeof TRIGGER_KEYS)[number]

/** Sentence labels (lists, run history) */
export const TRIGGERS: Record<TriggerKey, string> = {
    "task.completed": "When a task is completed",
    "task.overdue": "When a task becomes overdue",
    "client.created": "When a client is added",
    "project.created": "When a project is created",
    "document.uploaded": "When a document is uploaded"
}

/** Short labels (builder step cards, palette) */
export const TRIGGER_SHORT: Record<TriggerKey, string> = {
    "task.completed": "Task completed",
    "task.overdue": "Task overdue",
    "client.created": "Client created",
    "project.created": "Project created",
    "document.uploaded": "Document uploaded"
}

export const CONDITION_FIELDS = {
    "task.completed": ["priority", "assigneeId", "projectId"],
    "task.overdue": ["priority", "assigneeId", "projectId"],
    "client.created": ["industry", "status", "health"],
    "project.created": ["clientId", "priority", "health"],
    "document.uploaded": ["clientId", "projectId", "kind"]
} as const satisfies Record<TriggerKey, readonly string[]>

export type ConditionField = (typeof CONDITION_FIELDS)[TriggerKey][number]

/** How the builder asks for a value: a fixed list, an org record picker, or free text */
export const FIELD_META: Record<ConditionField, { label: string; values: readonly string[] | "member" | "project" | "client" | "text" }> = {
    priority: { label: "Priority", values: Object.values(Priority) },
    assigneeId: { label: "Assignee", values: "member" },
    projectId: { label: "Project", values: "project" },
    clientId: { label: "Client", values: "client" },
    industry: { label: "Industry", values: "text" },
    status: { label: "Status", values: Object.values(ClientStatus) },
    health: { label: "Health", values: Object.values(Health) },
    kind: { label: "File type", values: Object.values(DocumentItemKind) },
}

export const TASK_TRIGGERS: readonly TriggerKey[] = ["task.completed", "task.overdue"]

export const OPS = { eq: "is", neq: "is not", in: "is one of" } as const

export const conditionSchema = z.object({
    field: z.string().min(1),
    op: z.enum(["eq", "neq", "in"]),
    value: z.union([z.string().trim().min(1).max(100), z.array(z.string().min(1).max(100)).min(1).max(20)])
}).refine((c) => (c.op === "in") === Array.isArray(c.value), {
    message: "Use a list of values with 'is one of', and a single value otherwise",
    path: ["value"]
})

/** Who a created task goes to, resolved when the run happens */
export const ASSIGN_TO = {
    project_manager: "Project manager",
    assignee: "The task's assignee",
    actor: "Whoever triggered it",
} as const

export const actionSchema = z.discriminatedUnion("type", [
    z.object({
        type: z.literal("task.create"),
        title: z.string().trim().min(2).max(100),
        dueInDays: z.number().int().min(0).max(365).optional(),
        assignTo: z.enum(["project_manager", "assignee", "actor"]),
    }),
    z.object({
        type: z.literal("task.update"),
        status: z.enum(TaskStatus)
    }),
    z.object({
        type: z.literal("notify.user"),
        userId: z.string().min(1),
        subject: z.string().trim().min(2).max(150),
        message: z.string().trim().max(500).optional(),
    })
])

export type Condition = z.infer<typeof conditionSchema>
export type AutomationAction = z.infer<typeof actionSchema>
export type ActionType = AutomationAction["type"]

export const ACTION_LABELS: Record<ActionType, string> = {
    "task.create": "Create task",
    "task.update": "Update task",
    "notify.user": "Notify user",
}

const humanize = (v: string) => v.replace(/_/g, " ")

/** "Create task “Kickoff call”", used for list chips and run steps */
export function describeAction(a: AutomationAction, names?: Record<string, string>) {
    switch (a.type) {
        case "task.create": return `Create task “${a.title}”`
        case "task.update": return `Set task to ${humanize(a.status)}`
        case "notify.user": return `Notify ${names?.[a.userId] ?? "a teammate"}`
    }
}

/** "Priority is urgent" (ids are shown through `names` when given) */
export function describeCondition(c: Condition, names?: Record<string, string>) {
    const label = FIELD_META[c.field as ConditionField]?.label ?? c.field
    const show = (v: string) => names?.[v] ?? humanize(v)
    const value = Array.isArray(c.value) ? c.value.map(show).join(", ") : show(c.value)
    return `${label} ${OPS[c.op]} ${value}`
}

type RuleParts = {
    trigger?: TriggerKey;
    conditions?: Condition[];
    actions?: AutomationAction[]
}

/** Checks that span fields: the trigger decides which conditions and actions make sense */
function checkRule(rule: RuleParts, ctx: z.RefinementCtx) {
    if (!rule.trigger) {
        if (rule.conditions || rule.actions) {
            ctx.addIssue({ code: "custom", message: "Send the trigger when changing conditions or actions", path: ["trigger"] })
        }
        return
    }
    const trigger = rule.trigger
    const allowed: readonly string[] = CONDITION_FIELDS[trigger]
    const isTaskTrigger = TASK_TRIGGERS.includes(trigger)

    rule.conditions?.forEach((c, i) => {
        if (!allowed.includes(c.field)) {
            ctx.addIssue({ code: "custom", message: `"${c.field}" can't be used with this trigger`, path: ["conditions", i, "field"] })
        }
    })

    rule.actions?.forEach((a, i) => {
        const issue = (message: string) => ctx.addIssue({ code: "custom", message, path: ["actions", i, "type"] })
        if (a.type === "task.update" && !isTaskTrigger) issue("Update task only works with task triggers")
        if (a.type === "task.create") {
            if (trigger === "client.created") issue("A new client has no project to add the task to")
            if (a.assignTo === "assignee" && !isTaskTrigger) issue("Only task triggers have an assignee")
            if (a.assignTo === "actor" && trigger === "task.overdue") issue("Nobody triggers an overdue task, so pick another assignee")
        }
    })
}

const automationBase = z.object({
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().max(200).optional(),
    active: z.boolean(),
    trigger: z.enum(TRIGGER_KEYS),
    conditions: z.array(conditionSchema).max(10),
    actions: z.array(actionSchema).min(1).max(10)
})

export const createAutomationSchema = automationBase.extend({
    active: z.boolean().default(false),
    conditions: z.array(conditionSchema).max(10).default([])
}).superRefine(checkRule)

export const updateAutomationSchema = automationBase.partial().superRefine(checkRule)

/** What the runner re-parses from the stored row */
export const ruleSchema = automationBase.pick({ trigger: true, conditions: true, actions: true }).superRefine(checkRule)
export type Rule = z.infer<typeof ruleSchema>
