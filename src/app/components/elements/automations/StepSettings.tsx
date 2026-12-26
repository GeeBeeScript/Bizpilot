"use client";

import { Check, Sparkles } from "lucide-react";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import { NativeSelect, NativeSelectOption } from "@/app/components/ui/native-select";
import { Field } from "@/app/components/generalUIcomp/SidePanel";
import { useOrgOptions } from "@/context/orgOptionsContext";
import { PALETTE, defaultConfig, isTriggerKey } from "@/lib/automation-flow";
import {
  ASSIGN_TO, CONDITION_FIELDS, FIELD_META, OPS, TASK_TRIGGERS, TRIGGERS, TRIGGER_KEYS, TRIGGER_SHORT,
  type AutomationAction, type Condition, type ConditionField, type TriggerKey,
} from "@/lib/schemas/automations";
import { TaskStatus } from "@/app/generated/prisma/enums";
import { cn } from "@/lib/utils";
import type { AutomationNodeKind } from "@/types";

type Option = { value: string; label: string };
const humanize = (v: string) => (v.charAt(0).toUpperCase() + v.slice(1)).replace(/_/g, " ");

type Props = {
  kind: AutomationNodeKind;
  type: string;
  config?: Record<string, unknown>;
  /** The workflow's trigger, which decides the fields and actions that make sense */
  trigger?: TriggerKey;
  onChange: (type: string, config?: Record<string, unknown>) => void;
  disabled?: boolean;
};

/** Settings for one step in the builder's side panel. Writes the real rule config. */
export const StepSettings = ({ kind, type, config, trigger, onChange, disabled }: Props) => {
  const { members, projects, clients } = useOrgOptions();

  const optionsFor = (field: ConditionField): Option[] | "text" => {
    const v = FIELD_META[field].values;
    if (v === "text") return "text";
    if (v === "member") return members.map((m) => ({ value: m.id, label: m.name }));
    if (v === "project") return projects.map((p) => ({ value: p.id, label: `${p.name} · ${p.clientName}` }));
    if (v === "client") return clients.map((c) => ({ value: c.id, label: c.name }));
    return v.map((x) => ({ value: x, label: humanize(x) }));
  };

  if (kind === "trigger") {
    return (
      <fieldset disabled={disabled} className="space-y-3">
        <Field label="When this happens" htmlFor="s-trigger">
          <NativeSelect id="s-trigger" value={isTriggerKey(type) ? type : ""} onChange={(e) => onChange(e.target.value)} className="h-9 w-full">
            {!isTriggerKey(type) && <NativeSelectOption value="">Choose a trigger…</NativeSelectOption>}
            {TRIGGER_KEYS.map((k) => (
              <NativeSelectOption key={k} value={k}>{TRIGGER_SHORT[k]}</NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        {isTriggerKey(type) && <p className="text-xs text-muted-foreground">{TRIGGERS[type]}, the workflow runs once for that record.</p>}
      </fieldset>
    );
  }

  if (kind === "ai") {
    return (
      <p className="flex gap-2 rounded-lg bg-ai/8 px-3 py-2.5 text-sm text-ai-ink ring-1 ring-ai/20">
        <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden />
        AI steps arrive with BizPilot AI. Remove this step to save the workflow for now.
      </p>
    );
  }

  if (kind === "condition") {
    const c = (config ?? defaultConfig("condition", "condition", trigger)) as Condition;
    const fields = (trigger ? CONDITION_FIELDS[trigger] : (Object.keys(FIELD_META) as ConditionField[])) as readonly ConditionField[];
    const field = (fields.includes(c.field as ConditionField) ? c.field : fields[0]) as ConditionField;
    const opts = optionsFor(field);
    const multi = c.op === "in";
    const values = Array.isArray(c.value) ? c.value : c.value ? [c.value] : [];
    const set = (next: Partial<Condition>) => onChange("condition", { ...c, field, ...next });

    return (
      <fieldset disabled={disabled} className="space-y-3">
        {!trigger && <p className="text-xs text-warning">Pick the trigger first: it decides which fields you can check.</p>}
        {field !== c.field && <p className="text-xs text-warning">“{c.field}” doesn&apos;t apply to this trigger. Choose another field.</p>}
        <div className="grid grid-cols-2 gap-2">
          <Field label="Field" htmlFor="s-field">
            <NativeSelect id="s-field" value={field} onChange={(e) => set({ field: e.target.value, value: multi ? [] : "" })} className="h-9 w-full">
              {fields.map((f) => (
                <NativeSelectOption key={f} value={f}>{FIELD_META[f].label}</NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Operator" htmlFor="s-op">
            <NativeSelect
              id="s-op"
              value={c.op}
              onChange={(e) => {
                const op = e.target.value as Condition["op"];
                set({ op, value: op === "in" ? values : (values[0] ?? "") });
              }}
              className="h-9 w-full"
            >
              {(Object.keys(OPS) as Condition["op"][]).map((o) => (
                <NativeSelectOption key={o} value={o}>{OPS[o]}</NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
        </div>

        <Field label={multi ? "Values" : "Value"} htmlFor="s-value" hint={opts === "text" && multi ? "Separate values with commas" : undefined}>
          {opts === "text" ? (
            <Input
              id="s-value"
              value={values.join(multi ? ", " : "")}
              onChange={(e) =>
                set({ value: multi ? e.target.value.split(",").map((v) => v.trim()).filter(Boolean) : e.target.value })
              }
              placeholder={multi ? "Insurance, Healthcare" : "Insurance"}
              className="h-9"
            />
          ) : multi ? (
            <div id="s-value" className="flex flex-wrap gap-1.5" role="group" aria-label="Values">
              {opts.length === 0 && <p className="text-xs text-muted-foreground">Nothing to choose from yet.</p>}
              {opts.map((o) => {
                const on = values.includes(o.value);
                return (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set({ value: on ? values.filter((v) => v !== o.value) : [...values, o.value] })}
                    className={cn(
                      "flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ring-1 transition-colors",
                      on ? "bg-primary/10 text-primary-blue ring-primary/40" : "bg-card text-muted-foreground ring-border hover:text-foreground",
                    )}
                  >
                    {on && <Check className="size-3" aria-hidden />} {o.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <NativeSelect id="s-value" value={values[0] ?? ""} onChange={(e) => set({ value: e.target.value })} className="h-9 w-full">
              <NativeSelectOption value="">Choose…</NativeSelectOption>
              {opts.map((o) => (
                <NativeSelectOption key={o.value} value={o.value}>{o.label}</NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </Field>
      </fieldset>
    );
  }

  // Actions
  const a = (config ?? defaultConfig("action", type)) as AutomationAction | undefined;
  const isTaskTrigger = !!trigger && TASK_TRIGGERS.includes(trigger);
  const update = (patch: Record<string, unknown>) => onChange(type, { ...a, ...patch });

  return (
    <fieldset disabled={disabled} className="space-y-3">
      <Field label="Action" htmlFor="s-action">
        <NativeSelect id="s-action" value={type} onChange={(e) => onChange(e.target.value, defaultConfig("action", e.target.value, trigger))} className="h-9 w-full">
          {PALETTE.action.map((p) => (
            <NativeSelectOption key={p.type} value={p.type}>{p.label}</NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>

      {a?.type === "task.create" && (
        <>
          {trigger === "client.created" && <p className="text-xs text-warning">A new client has no project yet, so this trigger can&apos;t create tasks.</p>}
          <Field label="Task title" htmlFor="s-title">
            <Input id="s-title" value={a.title} maxLength={100} onChange={(e) => update({ title: e.target.value })} placeholder="Kickoff call" className="h-9" />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Due in (days)" htmlFor="s-due">
              <Input
                id="s-due"
                type="number"
                min={0}
                max={365}
                value={a.dueInDays ?? 3}
                onChange={(e) => update({ dueInDays: Math.max(0, Math.min(365, Number(e.target.value) || 0)) })}
                className="h-9"
              />
            </Field>
            <Field label="Assign to" htmlFor="s-assign">
              <NativeSelect id="s-assign" value={a.assignTo} onChange={(e) => update({ assignTo: e.target.value })} className="h-9 w-full">
                {(Object.keys(ASSIGN_TO) as (keyof typeof ASSIGN_TO)[])
                  .filter((k) => (k === "assignee" ? isTaskTrigger : k === "actor" ? trigger !== "task.overdue" : true))
                  .map((k) => (
                    <NativeSelectOption key={k} value={k}>{ASSIGN_TO[k]}</NativeSelectOption>
                  ))}
              </NativeSelect>
            </Field>
          </div>
          <p className="text-xs text-muted-foreground">The task is added to the same project, as To do with medium priority.</p>
        </>
      )}

      {a?.type === "task.update" && (
        <>
          {!isTaskTrigger && <p className="text-xs text-warning">Update task only works with the task triggers.</p>}
          <Field label="Move the task to" htmlFor="s-status">
            <NativeSelect id="s-status" value={a.status} onChange={(e) => update({ status: e.target.value })} className="h-9 w-full">
              {Object.values(TaskStatus).map((s) => (
                <NativeSelectOption key={s} value={s}>{humanize(s)}</NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
        </>
      )}

      {a?.type === "notify.user" && (
        <>
          <Field label="Email" htmlFor="s-user">
            <NativeSelect id="s-user" value={a.userId} onChange={(e) => update({ userId: e.target.value })} className="h-9 w-full">
              <NativeSelectOption value="">Choose a teammate…</NativeSelectOption>
              {members.map((m) => (
                <NativeSelectOption key={m.id} value={m.id}>{m.name}</NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Subject" htmlFor="s-subject">
            <Input id="s-subject" value={a.subject} maxLength={150} onChange={(e) => update({ subject: e.target.value })} placeholder="An urgent task was completed" className="h-9" />
          </Field>
          <Field label="Message" htmlFor="s-message" hint="Optional. The email also names the trigger and the record">
            <Textarea id="s-message" value={a.message ?? ""} maxLength={500} onChange={(e) => update({ message: e.target.value || undefined })} rows={3} />
          </Field>
        </>
      )}
    </fieldset>
  );
};
