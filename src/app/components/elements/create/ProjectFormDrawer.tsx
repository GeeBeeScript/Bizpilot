"use client";

import { useState, useTransition } from "react";
import { useRouter } from "@/app/components/shell/AppLink";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/app/components/ui/native-select";
import { Button } from "@/app/components/ui/button";
import { Checkbox } from "@/app/components/ui/checkbox";
import { Switch } from "@/app/components/ui/switch";
import {
  Field,
  PanelSection,
  SidePanel,
} from "@/app/components/generalUIcomp/SidePanel";
import { LoadingButton } from "@/app/components/generalUIcomp/LoadingButton";
import { UserAvatar } from "@/app/components/generalUIcomp/UserAvatar";
import { notify } from "@/lib/notify";
import { useViewer } from "@/context/viewerContext";
import { useOrgOptions } from "@/context/orgOptionsContext";
import {
  createProjectAction,
  updateProjectAction,
} from "@/app/components/demo/actions";
import type { Project } from "@/types";

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** Preselects the client when creating from a client page */
  clientId?: string;
  /** Edit mode when provided */
  project?: Project;
};

const STATUSES = [
  ["planning", "Planning"],
  ["active", "Active"],
  ["on-hold", "On hold"],
  ["completed", "Completed"],
] as const;
const HEALTH = [
  ["on-track", "On track"],
  ["at-risk", "At risk"],
  ["off-track", "Off track"],
] as const;
const PRIORITIES = ["low", "medium", "high", "urgent"] as const;

/** UI enums use "on-hold"; the database enums use "on_hold" */
const toDb = (v: string) => v.replace("-", "_");
/** ISO string → value for <input type="date"> */
const dateInput = (iso?: string) => iso?.slice(0, 10) ?? "";
const amount = (v: string) => Number(v.replace(/[^\d.]/g, ""));

const text = (fd: FormData, key: string) => {
  const v = String(fd.get(key) ?? "").trim();
  return v || undefined;
};

/** Create / edit Project drawer (§15.4) */
export const ProjectFormDrawer = ({
  open,
  onOpenChange,
  clientId,
  project,
}: Props) => {
  const router = useRouter();
  const viewer = useViewer();
  const { clients, members } = useOrgOptions();
  const editing = !!project;

  const [pending, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState<string>();
  const [touched, setTouched] = useState(false);
  const [name, setName] = useState(project?.name ?? "");
  const [client, setClient] = useState(project?.client.id ?? clientId ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [start, setStart] = useState(
    dateInput(project?.startDate) || dateInput(new Date().toISOString()),
  );
  const [deadline, setDeadline] = useState(dateInput(project?.deadline));
  const [budget, setBudget] = useState(project ? String(project.budget) : "");
  const [team, setTeam] = useState<Set<string>>(
    new Set(project ? project.team.map((m) => m.id) : [viewer.user.id]),
  );
  const [collab, setCollab] = useState(project?.clientCollaboration ?? false);

  const errors = {
    name: name.trim().length < 2 ? "Project name is required" : undefined,
    client: !client ? "Choose a client" : undefined,
    description:
      description.trim().length < 2 ? "Add a short description" : undefined,
    start: !start ? "Pick a start date" : undefined,
    deadline: !deadline
      ? "Pick a deadline"
      : start && deadline < start
        ? "Deadline must be after the start date"
        : undefined,
    budget: !(amount(budget) > 0) ? "Enter a budget" : undefined,
  };
  const invalid = Object.values(errors).some(Boolean);
  const err = (k: keyof typeof errors) => (touched ? errors[k] : undefined);

  const toggleMember = (id: string) =>
    setTeam((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched(true);
    if (invalid) return;
    const fd = new FormData(e.currentTarget);
    // Editing: an emptied optional field is sent as null to clear it
    // (undefined means "leave unchanged"). Creating: undefined is enough.
    const clearable = (key: string) =>
      text(fd, key) ?? (project ? null : undefined);
    const common = {
      name: name.trim(),
      description: description.trim(),
      managerId: clearable("managerId"),
      startDate: start,
      deadline,
      status: toDb(String(fd.get("status"))),
      priority: String(fd.get("priority")),
      budget: amount(budget),
      team: [...team],
      clientCollaboration: collab,
    };
    setSubmitError(undefined);
    startTransition(async () => {
      const res = project
        ? await updateProjectAction(project.id, {
            ...common,
            health: toDb(String(fd.get("health"))),
            spent: amount(String(fd.get("spent") ?? "0")),
            blocker: clearable("blocker"),
          })
        : await createProjectAction({
            ...common,
            clientId: client,
            health: "on_track",
            spent: 0,
          });
      if (res && "error" in res) {
        setSubmitError(res.error);
        return;
      }
      onOpenChange(false);
      notify.success(editing ? "Project updated" : "Project created", {
        description: `${name.trim()} · ${clients.find((c) => c.id === client)?.name ?? ""}`,
      });
      if (!editing && res && "id" in res) router.push(`/u/projects/${res.id}`);
      else router.refresh();
    });
  };

  return (
    <SidePanel
      open={open}
      onOpenChange={(o) => !pending && onOpenChange(o)}
      size="lg"
      title={editing ? "Edit project" : "New project"}
      description={
        editing
          ? "Update the plan, people and commercials."
          : "Set up the engagement. You can add tasks and documents next."
      }
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            Cancel
          </Button>
          <LoadingButton type="submit" form="project-form" loading={pending}>
            {editing ? "Save changes" : "Create project"}
          </LoadingButton>
        </>
      }
    >
      <form id="project-form" onSubmit={onSubmit} noValidate>
        {submitError && (
          <p
            role="alert"
            className="mb-4 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {submitError}
          </p>
        )}
        <PanelSection title="Basics">
          <Field label="Project name *" htmlFor="p-name" error={err("name")}>
            <Input
              id="p-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={!!err("name")}
              placeholder="Customer Portal"
              className="h-9"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Client *" htmlFor="p-client" error={err("client")}>
              <NativeSelect
                id="p-client"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                aria-invalid={!!err("client")}
                // Moving a project to another client isn't supported
                disabled={editing}
                className="h-9"
              >
                <NativeSelectOption value="">Select client…</NativeSelectOption>
                {clients.map((c) => (
                  <NativeSelectOption key={c.id} value={c.id}>
                    {c.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Project manager" htmlFor="p-pm">
              <NativeSelect
                id="p-pm"
                name="managerId"
                defaultValue={project ? (project.manager?.id ?? "") : viewer.user.id}
                className="h-9"
              >
                <NativeSelectOption value="">Unassigned</NativeSelectOption>
                {members.map((m) => (
                  <NativeSelectOption key={m.id} value={m.id}>
                    {m.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Status" htmlFor="p-status">
              <NativeSelect
                id="p-status"
                name="status"
                defaultValue={project?.status ?? "planning"}
                className="h-9"
              >
                {STATUSES.filter(
                  ([v]) => editing || v === "planning" || v === "active",
                ).map(([v, label]) => (
                  <NativeSelectOption key={v} value={v}>
                    {label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Priority" htmlFor="p-pri">
              <NativeSelect
                id="p-pri"
                name="priority"
                defaultValue={project?.priority ?? "medium"}
                className="h-9"
              >
                {PRIORITIES.map((v) => (
                  <NativeSelectOption key={v} value={v}>
                    {v[0].toUpperCase() + v.slice(1)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            {editing && (
              <Field label="Health" htmlFor="p-health">
                <NativeSelect
                  id="p-health"
                  name="health"
                  defaultValue={project.health}
                  className="h-9"
                >
                  {HEALTH.map(([v, label]) => (
                    <NativeSelectOption key={v} value={v}>
                      {label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </Field>
            )}
          </div>
          <Field
            label="Description *"
            htmlFor="p-desc"
            error={err("description")}
          >
            <Textarea
              id="p-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-invalid={!!err("description")}
              placeholder="What does success look like?"
            />
          </Field>
          {editing && (
            <Field label="Blocker" htmlFor="p-blocker">
              <Input
                id="p-blocker"
                name="blocker"
                defaultValue={project.blocker ?? ""}
                placeholder="What's holding the project up, if anything?"
                className="h-9"
              />
            </Field>
          )}
        </PanelSection>

        <PanelSection title="Timeline">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Start date *" htmlFor="p-start" error={err("start")}>
              <Input
                id="p-start"
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                aria-invalid={!!err("start")}
                className="h-9"
              />
            </Field>
            <Field label="Deadline *" htmlFor="p-end" error={err("deadline")}>
              <Input
                id="p-end"
                type="date"
                value={deadline}
                min={start || undefined}
                onChange={(e) => setDeadline(e.target.value)}
                aria-invalid={!!err("deadline")}
                className="h-9"
              />
            </Field>
          </div>
        </PanelSection>

        <PanelSection title="Commercial">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Budget *" htmlFor="p-budget" error={err("budget")}>
              <Input
                id="p-budget"
                inputMode="numeric"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                aria-invalid={!!err("budget")}
                placeholder="$"
                className="h-9"
              />
            </Field>
            {editing && (
              <Field label="Spent to date" htmlFor="p-spent">
                <Input
                  id="p-spent"
                  name="spent"
                  inputMode="numeric"
                  defaultValue={String(project.spent)}
                  className="h-9"
                />
              </Field>
            )}
          </div>
        </PanelSection>

        <PanelSection title="Team">
          {members.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No team members found. Invite people from the Team page.
            </p>
          ) : (
            <ul className="grid gap-1 sm:grid-cols-2">
              {members.map((m) => (
                <li key={m.id}>
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-muted/60">
                    <Checkbox
                      checked={team.has(m.id)}
                      onCheckedChange={() => toggleMember(m.id)}
                    />
                    <UserAvatar person={m} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm">{m.name}</span>
                      {m.role && (
                        <span className="block truncate text-xs text-muted-foreground capitalize">
                          {m.role}
                        </span>
                      )}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </PanelSection>

        <PanelSection title="Client collaboration">
          <label className="flex items-start justify-between gap-4 rounded-lg bg-muted/50 p-3">
            <span>
              <span className="block text-sm font-medium text-heading">
                Enable client collaboration
              </span>
              <span className="block text-xs text-muted-foreground">
                Client contacts can view progress, share documents and approve
                deliverables. Invite them from the project&apos;s Team tab.
              </span>
            </span>
            <Switch
              checked={collab}
              onCheckedChange={setCollab}
              aria-label="Enable client collaboration"
            />
          </label>
        </PanelSection>
      </form>
    </SidePanel>
  );
};
