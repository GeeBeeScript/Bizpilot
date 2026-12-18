"use client";

import { useState, useTransition } from "react";
import { useRouter } from "@/app/components/shell/AppLink";
import { Diamond, Ellipsis, Plus } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/app/components/ui/native-select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/app/components/ui/alert-dialog";
import {
  Field,
  PanelSection,
  SidePanel,
} from "@/app/components/generalUIcomp/SidePanel";
import { LoadingButton } from "@/app/components/generalUIcomp/LoadingButton";
import { SectionCard } from "@/app/components/generalUIcomp/SectionCard";
import { EmptyState } from "@/app/components/generalUIcomp/States";
import { Chip } from "@/app/components/generalUIcomp/Chips";
import { useViewer } from "@/context/viewerContext";
import { can } from "@/server/auth/permissions";
import {
  createMilestoneAction,
  deleteMilestoneAction,
  updateMilestoneAction,
} from "@/app/components/demo/actions";
import { formatLongDate } from "@/lib/date";
import { notify } from "@/lib/notify";
import { cn } from "@/lib/utils";
import type { Milestone } from "@/types";

const msMeta: Record<
  Milestone["status"],
  { label: string; tone: "success" | "neutral" | "danger" | "ai" }
> = {
  done: { label: "Approved", tone: "success" },
  upcoming: { label: "Upcoming", tone: "neutral" },
  late: { label: "Late", tone: "danger" },
  "awaiting-approval": { label: "Awaiting client approval", tone: "ai" },
};

/** Statuses that are stored. "late" is derived from the date, never saved. */
const STORED = [
  ["upcoming", "Upcoming"],
  ["awaiting-approval", "Awaiting client approval"],
  ["done", "Approved"],
] as const;

const toDb = (v: string) => v.replace("-", "_");

type ActionResult = { error: string } | object | undefined | void;
const failed = (res: ActionResult): res is { error: string } =>
  !!res && "error" in res;

/** Add / edit milestone panel */
const MilestoneForm = ({
  open,
  onOpenChange,
  projectId,
  milestone,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  projectId: string;
  milestone?: Milestone;
  onSaved: () => void;
}) => {
  const [pending, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState<string>();
  const [touched, setTouched] = useState(false);
  const [name, setName] = useState(milestone?.name ?? "");
  const [date, setDate] = useState(milestone?.date.slice(0, 10) ?? "");

  const errors = {
    name: name.trim().length < 2 ? "Name the milestone" : undefined,
    date: !date ? "Pick a date" : undefined,
  };
  const err = (k: keyof typeof errors) => (touched ? errors[k] : undefined);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched(true);
    if (errors.name || errors.date) return;
    const status = toDb(
      String(new FormData(e.currentTarget).get("status") ?? "upcoming"),
    );
    const payload = { name: name.trim(), date, status };
    setSubmitError(undefined);
    startTransition(async () => {
      const res = milestone
        ? await updateMilestoneAction(milestone.id, projectId, payload)
        : await createMilestoneAction(projectId, payload);
      if (failed(res)) {
        setSubmitError(res.error);
        return;
      }
      onOpenChange(false);
      notify.success(milestone ? "Milestone updated" : "Milestone added", {
        description: payload.name,
      });
      onSaved();
    });
  };

  return (
    <SidePanel
      open={open}
      onOpenChange={(o) => !pending && onOpenChange(o)}
      title={milestone ? "Edit milestone" : "Add milestone"}
      description="Key deliverables and client approvals on the project timeline."
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            Cancel
          </Button>
          <LoadingButton type="submit" form="milestone-form" loading={pending}>
            {milestone ? "Save changes" : "Add milestone"}
          </LoadingButton>
        </>
      }
    >
      <form id="milestone-form" onSubmit={onSubmit} noValidate>
        {submitError && (
          <p
            role="alert"
            className="mb-4 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {submitError}
          </p>
        )}
        <PanelSection title="Milestone">
          <Field label="Name *" htmlFor="ms-name" error={err("name")}>
            <Input
              id="ms-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={!!err("name")}
              placeholder="UAT & launch"
              className="h-9"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date *" htmlFor="ms-date" error={err("date")}>
              <Input
                id="ms-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-invalid={!!err("date")}
                className="h-9"
              />
            </Field>
            <Field label="Status" htmlFor="ms-status">
              <NativeSelect
                id="ms-status"
                name="status"
                defaultValue={
                  !milestone || milestone.status === "late"
                    ? "upcoming"
                    : milestone.status
                }
                className="h-9"
              >
                {STORED.map(([v, label]) => (
                  <NativeSelectOption key={v} value={v}>
                    {label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
          </div>
        </PanelSection>
      </form>
    </SidePanel>
  );
};

/** Milestones section of the project overview, with add / edit / status / delete */
export const MilestonesCard = ({
  projectId,
  milestones,
}: {
  projectId: string;
  milestones: Milestone[];
}) => {
  const router = useRouter();
  const viewer = useViewer();
  const canManage = can(viewer.activeOrg.role, "milestone:create");
  // `null` = closed, `undefined` milestone = add mode
  const [editing, setEditing] = useState<{ milestone?: Milestone } | null>(
    null,
  );
  const [deleting, setDeleting] = useState<Milestone | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [removing, startRemove] = useTransition();
  const [, startStatus] = useTransition();

  const sorted = [...milestones].sort(
    (a, b) => +new Date(a.date) - +new Date(b.date),
  );

  const setStatus = (m: Milestone, status: string) => {
    setBusyId(m.id);
    startStatus(async () => {
      const res = await updateMilestoneAction(m.id, projectId, {
        status: toDb(status),
      });
      setBusyId(null);
      if (failed(res)) {
        notify.error("Couldn't update the milestone", {
          description: res.error,
        });
        return;
      }
      router.refresh();
    });
  };

  const remove = () =>
    startRemove(async () => {
      if (!deleting) return;
      const res = await deleteMilestoneAction(deleting.id);
      if (failed(res)) {
        notify.error("Couldn't delete the milestone", {
          description: res.error,
        });
        return;
      }
      notify.success("Milestone deleted", { description: deleting.name });
      setDeleting(null);
      router.refresh();
    });

  return (
    <SectionCard
      title="Milestones"
      icon={Diamond}
      actions={
        canManage && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={() => setEditing({})}
          >
            <Plus /> Add
          </Button>
        )
      }
    >
      {sorted.length ? (
        <ol className="relative space-y-3 pl-5">
          <span
            className="absolute top-1 bottom-1 left-[0.4rem] w-px bg-border"
            aria-hidden
          />
          {sorted.map((m) => (
            <li
              key={m.id}
              className={cn(
                "relative flex flex-wrap items-center gap-x-3 gap-y-1 transition-opacity",
                busyId === m.id && "opacity-50",
              )}
            >
              <Diamond
                className={cn(
                  "absolute top-1 -left-5 size-3.5 bg-card",
                  m.status === "done"
                    ? "fill-success text-success"
                    : m.status === "late"
                      ? "fill-danger text-danger"
                      : "fill-ai text-ai",
                )}
                aria-hidden
              />
              <span className="flex-1 text-sm text-heading">{m.name}</span>
              <span className="tabular text-xs text-muted-foreground">
                {formatLongDate(m.date)}
              </span>
              <Chip tone={msMeta[m.status].tone}>{msMeta[m.status].label}</Chip>
              {canManage && (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Actions for ${m.name}`}
                        disabled={busyId === m.id}
                      >
                        <Ellipsis />
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuItem onClick={() => setEditing({ milestone: m })}>
                      Edit milestone
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {STORED.filter(([v]) => v !== m.status).map(([v, label]) => (
                      <DropdownMenuItem key={v} onClick={() => setStatus(m, v)}>
                        Mark as {label.toLowerCase()}
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => setDeleting(m)}
                    >
                      Delete…
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState
          compact
          icon={Diamond}
          title="No milestones yet"
          description="Add milestones to track key deliverables and client approvals."
        />
      )}

      <MilestoneForm
        // Remount per target so the form starts from that milestone's values
        key={editing ? (editing.milestone?.id ?? "new") : "closed"}
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        projectId={projectId}
        milestone={editing?.milestone}
        onSaved={() => router.refresh()}
      />

      <AlertDialog
        open={!!deleting}
        onOpenChange={(o) => !removing && !o && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              The milestone is removed from the project and its timeline. This
              can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              disabled={removing}
              onClick={(e) => {
                e.preventDefault();
                remove();
              }}
            >
              {removing ? "Deleting…" : "Delete milestone"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SectionCard>
  );
};
