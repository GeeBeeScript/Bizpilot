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
import {
  Field,
  PanelSection,
  SidePanel,
} from "@/app/components/generalUIcomp/SidePanel";
import { LoadingButton } from "@/app/components/generalUIcomp/LoadingButton";
import { taskStatusMap } from "@/app/components/generalUIcomp/Chips";
import { PRIORITIES } from "@/app/components/elements/tasks/TaskMenus";
import { useOrgOptions } from "@/context/orgOptionsContext";
import { useViewer } from "@/context/viewerContext";
import { createTaskAction } from "@/app/components/demo/actions";
import { notify } from "@/lib/notify";
import type { TaskStatus } from "@/types";

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  projectId?: string;
};

/** New tasks start in one of these; the rest are reached by working the task */
const START_STATUSES: TaskStatus[] = ["backlog", "todo", "in-progress"];
const toDb = (v: string) => v.replace("-", "_");
const today = () => new Date().toISOString().slice(0, 10);

/** Quick task creation (§29) */
export const TaskFormDrawer = ({ open, onOpenChange, projectId }: Props) => {
  const router = useRouter();
  const viewer = useViewer();
  const { projects, members } = useOrgOptions();
  const [pending, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState<string>();
  const [touched, setTouched] = useState(false);
  const [title, setTitle] = useState("");
  const [project, setProject] = useState(projectId ?? projects[0]?.id ?? "");
  const [start, setStart] = useState(today);
  const [due, setDue] = useState("");

  const errors = {
    title: title.trim().length < 2 ? "Give the task a title" : undefined,
    project: !project ? "Pick a project" : undefined,
    due: !due
      ? "Pick a due date"
      : due < start
        ? "Due date can't be before the start date"
        : undefined,
  };
  const invalid = Object.values(errors).some(Boolean);
  const err = (k: keyof typeof errors) => (touched ? errors[k] : undefined);
  const defaultAssignee = members.some((m) => m.id === viewer.user.id)
    ? viewer.user.id
    : members[0]?.id;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched(true);
    if (invalid) return;
    const fd = new FormData(e.currentTarget);
    const description = String(fd.get("description") ?? "").trim();
    setSubmitError(undefined);
    startTransition(async () => {
      const res = await createTaskAction(project, {
        title: title.trim(),
        description: description || undefined,
        assigneeId: String(fd.get("assigneeId")),
        status: toDb(String(fd.get("status"))),
        priority: String(fd.get("priority")),
        startDate: start,
        dueDate: due,
      });
      if (res && "error" in res) {
        setSubmitError(res.error);
        return;
      }
      onOpenChange(false);
      notify.success("Task created", {
        description: `${res.key} · ${title.trim()}`,
      });
      router.refresh();
    });
  };

  return (
    <SidePanel
      open={open}
      onOpenChange={(o) => !pending && onOpenChange(o)}
      title="New task"
      footer={
        <>
          <Button
            variant="ghost"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <LoadingButton type="submit" form="task-form" loading={pending}>
            Create task
          </LoadingButton>
        </>
      }
    >
      <form id="task-form" onSubmit={onSubmit} noValidate>
        {submitError && (
          <p
            role="alert"
            className="mb-4 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {submitError}
          </p>
        )}
        <PanelSection title="Task">
          <Field label="Title *" htmlFor="t-title" error={err("title")}>
            <Input
              id="t-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-invalid={!!err("title")}
              placeholder="What needs to be done?"
              maxLength={100}
              className="h-9"
            />
          </Field>
          <Field label="Description" htmlFor="t-desc">
            <Textarea
              id="t-desc"
              name="description"
              rows={4}
              maxLength={200}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Project *" htmlFor="t-proj" error={err("project")}>
              <NativeSelect
                id="t-proj"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                disabled={!!projectId}
                className="h-9"
              >
                {!projects.length && (
                  <NativeSelectOption value="">No projects yet</NativeSelectOption>
                )}
                {projects.map((p) => (
                  <NativeSelectOption key={p.id} value={p.id}>
                    {p.name} — {p.clientName}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Assignee *" htmlFor="t-assignee">
              <NativeSelect
                id="t-assignee"
                name="assigneeId"
                defaultValue={defaultAssignee}
                className="h-9"
              >
                {members.map((p) => (
                  <NativeSelectOption key={p.id} value={p.id}>
                    {p.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Status" htmlFor="t-status">
              <NativeSelect
                id="t-status"
                name="status"
                defaultValue="todo"
                className="h-9"
              >
                {START_STATUSES.map((s) => (
                  <NativeSelectOption key={s} value={s}>
                    {taskStatusMap[s].label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Priority" htmlFor="t-pri">
              <NativeSelect
                id="t-pri"
                name="priority"
                defaultValue="medium"
                className="h-9"
              >
                {PRIORITIES.map((p) => (
                  <NativeSelectOption key={p} value={p}>
                    {p[0].toUpperCase() + p.slice(1)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Start date *" htmlFor="t-start">
              <Input
                id="t-start"
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="h-9"
              />
            </Field>
            <Field label="Due date *" htmlFor="t-due" error={err("due")}>
              <Input
                id="t-due"
                type="date"
                value={due}
                min={start}
                onChange={(e) => setDue(e.target.value)}
                aria-invalid={!!err("due")}
                className="h-9"
              />
            </Field>
          </div>
        </PanelSection>
      </form>
    </SidePanel>
  );
};
