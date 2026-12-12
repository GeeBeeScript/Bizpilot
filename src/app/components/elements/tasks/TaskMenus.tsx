"use client";

import {
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/app/components/ui/dropdown-menu";
import { ArrowRightLeft, Check, Flag, UserRoundCog } from "lucide-react";
import { PriorityChip, taskStatusMap } from "@/app/components/generalUIcomp/Chips";
import { UserAvatar } from "@/app/components/generalUIcomp/UserAvatar";
import { useOrgOptions } from "@/context/orgOptionsContext";
import type { Person, Priority, Task, TaskStatus } from "@/types";

export const TASK_STATUSES: TaskStatus[] = [
  "backlog",
  "todo",
  "in-progress",
  "review",
  "blocked",
  "done",
];
export const PRIORITIES: Priority[] = ["urgent", "high", "medium", "low"];

/** "Change status" submenu, shared by task rows, cards and the detail panel */
export const StatusSubmenu = ({
  task,
  onChange,
  label = "Change status",
}: {
  task: Task;
  onChange: (s: TaskStatus) => void;
  label?: string;
}) => (
  <DropdownMenuSub>
    <DropdownMenuSubTrigger>
      <ArrowRightLeft /> {label}
    </DropdownMenuSubTrigger>
    <DropdownMenuSubContent className="min-w-40">
      {TASK_STATUSES.map((s) => {
        const meta = taskStatusMap[s];
        const Icon = meta.icon;
        return (
          <DropdownMenuItem
            key={s}
            onClick={() => onChange(s)}
            disabled={task.status === s}
          >
            <Icon /> {meta.label}
            {task.status === s && <Check className="ml-auto" />}
          </DropdownMenuItem>
        );
      })}
    </DropdownMenuSubContent>
  </DropdownMenuSub>
);

/** "Reassign" submenu: the org's active internal members */
export const ReassignSubmenu = ({
  task,
  onChange,
}: {
  task: Task;
  onChange: (p: Person) => void;
}) => {
  const { members } = useOrgOptions();
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <UserRoundCog /> Reassign
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="max-h-72 min-w-48 overflow-y-auto">
        {members.map((p) => (
          <DropdownMenuItem
            key={p.id}
            onClick={() => onChange(p)}
            disabled={task.assignee.id === p.id}
          >
            <UserAvatar person={p} className="size-5" /> {p.name}
            {task.assignee.id === p.id && <Check className="ml-auto" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
};

export const PrioritySubmenu = ({
  task,
  onChange,
}: {
  task: Task;
  onChange: (p: Priority) => void;
}) => (
  <DropdownMenuSub>
    <DropdownMenuSubTrigger>
      <Flag /> Change priority
    </DropdownMenuSubTrigger>
    <DropdownMenuSubContent className="min-w-36">
      {PRIORITIES.map((p) => (
        <DropdownMenuItem
          key={p}
          onClick={() => onChange(p)}
          disabled={task.priority === p}
        >
          <PriorityChip priority={p} />
          {task.priority === p && <Check className="ml-auto" />}
        </DropdownMenuItem>
      ))}
    </DropdownMenuSubContent>
  </DropdownMenuSub>
);
