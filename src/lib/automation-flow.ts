/**
 * The builder draws an automation as a graph, but it runs as a linear rule:
 * one trigger → conditions (all must match) → actions in order.
 * These helpers convert between the two. Shared by the DAL (rule → graph) and the builder (graph → rule).
 */
import {
    ACTION_LABELS, CONDITION_FIELDS, FIELD_META, TRIGGER_KEYS, TRIGGER_SHORT, TRIGGERS, describeAction, describeCondition,
    type AutomationAction, type Condition, type ConditionField, type Rule, type TriggerKey,
} from "@/lib/schemas/automations"
import type { AutomationEdge, AutomationNode, AutomationNodeKind } from "@/types"

/** Step library for the builder palette. AI steps are shown but arrive with Managely AI. */
export const PALETTE: Record<AutomationNodeKind, readonly { type: string; label: string; soon?: boolean }[]> = {
    trigger: TRIGGER_KEYS.map((k) => ({ type: k, label: TRIGGER_SHORT[k] })),
    condition: [{ type: "condition", label: "Field matches…" }],
    action: (Object.keys(ACTION_LABELS) as AutomationAction["type"][]).map((t) => ({ type: t, label: ACTION_LABELS[t] })),
    ai: [
        { type: "ai.summary", label: "Generate AI summary", soon: true },
        { type: "ai.classify", label: "AI classify", soon: true },
    ],
}

export const isTriggerKey = (v: string): v is TriggerKey => (TRIGGER_KEYS as readonly string[]).includes(v)

/** Starting settings for a step dropped on the canvas (not valid until configured) */
export function defaultConfig(kind: AutomationNodeKind, type: string, trigger?: TriggerKey): Record<string, unknown> | undefined {
    if (kind === "condition") {
        const field = trigger ? CONDITION_FIELDS[trigger][0] : "priority"
        return { field, op: "eq", value: "" }
    }
    if (kind !== "action") return undefined
    if (type === "task.create") return { type, title: "", dueInDays: 3, assignTo: "project_manager" }
    if (type === "task.update") return { type, status: "done" }
    if (type === "notify.user") return { type, userId: "", subject: "" }
    return undefined
}

/** Card title + one-line summary for a step, from its settings */
export function describeNode(kind: AutomationNodeKind, type: string, config: Record<string, unknown> | undefined, names?: Record<string, string>) {
    if (kind === "trigger" && isTriggerKey(type)) return { label: TRIGGER_SHORT[type], detail: TRIGGERS[type] }
    if (kind === "condition" && config) {
        const c = config as Condition
        const empty = !c.value || (Array.isArray(c.value) && c.value.length === 0)
        return { label: FIELD_META[c.field as ConditionField]?.label ?? "Condition", detail: empty ? "Not configured yet. Double-click to set it up" : describeCondition(c, names) }
    }
    if (kind === "action" && config) {
        const a = config as AutomationAction
        const ready = a.type === "task.create" ? !!a.title : a.type === "notify.user" ? !!a.userId && !!a.subject : true
        return { label: ACTION_LABELS[a.type] ?? "Action", detail: ready ? describeAction(a, names) : "Not configured yet. Double-click to set it up" }
    }
    return { label: PALETTE[kind]?.find((p) => p.type === type)?.label ?? "Step", detail: "Not configured yet. Double-click to set it up" }
}

const GAP = 300

/** Stored rule → a straight chain of steps on the canvas */
export function ruleToGraph(rule: Rule, names?: Record<string, string>): { nodes: AutomationNode[]; edges: AutomationEdge[] } {
    const nodes: AutomationNode[] = []
    const add = (id: string, kind: AutomationNodeKind, type: string, config?: Record<string, unknown>) => {
        nodes.push({ id, kind, type, ...describeNode(kind, type, config, names), position: { x: nodes.length * GAP, y: 120 }, config })
    }
    add("trigger", "trigger", rule.trigger)
    rule.conditions.forEach((c, i) => add(`c${i}`, "condition", "condition", c as Record<string, unknown>))
    rule.actions.forEach((a, i) => add(`a${i}`, "action", a.type, a as Record<string, unknown>))
    const edges = nodes.slice(1).map((n, i) => ({ id: `e${i}`, source: nodes[i].id, target: n.id }))
    return { nodes, edges }
}

type GraphNode = { id: string; data: { kind: AutomationNodeKind; type: string; label: string; config?: Record<string, unknown> } }
type GraphEdge = { source: string; target: string }

/**
 * Canvas → rule. The canvas allows any shape, so this checks it's a single line from the trigger:
 * every step connected, no branches, conditions before actions. Field-level checks are zod's job.
 */
export function graphToRule(nodes: GraphNode[], edges: GraphEdge[]):
    | { ok: true; rule: { trigger: TriggerKey; conditions: Condition[]; actions: AutomationAction[] }; order: string[] }
    | { ok: false; error: string; nodeId?: string } {
    const triggers = nodes.filter((n) => n.data.kind === "trigger")
    if (triggers.length === 0) return { ok: false, error: "Add a trigger to start the workflow" }
    if (triggers.length > 1) return { ok: false, error: "A workflow has one trigger" }
    const trigger = triggers[0]
    if (!isTriggerKey(trigger.data.type)) return { ok: false, error: "Pick a trigger", nodeId: trigger.id }

    const order: string[] = []
    let current: string | undefined = trigger.id
    while (current) {
        if (order.includes(current)) return { ok: false, error: "The workflow loops back on itself" }
        order.push(current)
        const next: GraphEdge[] = edges.filter((e) => e.source === current)
        if (next.length > 1) return { ok: false, error: "Branches aren't supported yet. Connect the steps in a single line", nodeId: current }
        current = next[0]?.target
    }
    const loose = nodes.find((n) => !order.includes(n.id))
    if (loose) return { ok: false, error: `Connect “${loose.data.label}” to the workflow, or delete it`, nodeId: loose.id }

    const byId = new Map(nodes.map((n) => [n.id, n]))
    const conditions: Condition[] = []
    const actions: AutomationAction[] = []
    for (const id of order.slice(1)) {
        const n = byId.get(id)!
        if (n.data.kind === "ai") return { ok: false, error: "AI steps arrive with Managely AI. Remove this step for now", nodeId: id }
        if (!n.data.config) return { ok: false, error: `Configure “${n.data.label}” first`, nodeId: id }
        if (n.data.kind === "condition") {
            if (actions.length) return { ok: false, error: "Put conditions before actions", nodeId: id }
            conditions.push(n.data.config as Condition)
        } else if (n.data.kind === "action") {
            actions.push(n.data.config as AutomationAction)
        }
    }
    if (!actions.length) return { ok: false, error: "Add at least one action" }
    return { ok: true, rule: { trigger: trigger.data.type, conditions, actions }, order }
}
