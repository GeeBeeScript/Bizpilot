"use client";

import { useState } from "react";
import { useRouter } from "@/app/components/shell/AppLink";
import { updateTaskAction } from "@/app/components/demo/actions";
import { notify } from "@/lib/notify";
import type { Task } from "@/types";

const toDb = (v: string) => v.replace("-", "_");

/** The fields the task UI can change inline, as an update payload (only what differs) */
const diff = (prev: Task, next: Task) => {
  const patch: Record<string, unknown> = {};
  if (prev.status !== next.status) patch.status = toDb(next.status);
  if (prev.priority !== next.priority) patch.priority = next.priority;
  if (prev.assignee.id !== next.assignee.id) patch.assigneeId = next.assignee.id;
  return patch;
};

/**
 * Task list state that persists inline edits. Every path that changes tasks
 * (row menus, board drag, detail panel, undo) goes through `change`, which
 * applies optimistically, saves each changed task and reverts it on failure.
 * Re-syncs from the server after `router.refresh()`.
 */
export const useTaskList = (initial: Task[]) => {
  const router = useRouter();
  const [tasks, setTasks] = useState(initial);
  const [prevInitial, setPrevInitial] = useState(initial);
  if (initial !== prevInitial) {
    setPrevInitial(initial);
    setTasks(initial);
  }

  const save = async (prev: Task, next: Task) => {
    const patch = diff(prev, next);
    if (!Object.keys(patch).length) return;
    const res = await updateTaskAction(next.id, next.projectId, patch);
    if (res && "error" in res) {
      setTasks((all) => all.map((t) => (t.id === prev.id ? prev : t)));
      notify.error("Couldn't save the task", { description: `${next.title} · ${res.error}` });
      return;
    }
    router.refresh();
  };

  /** Accepts the full list or a subset (e.g. a filtered view); merged by id */
  const change = (next: Task[]) => {
    const before = new Map(tasks.map((t) => [t.id, t]));
    const byId = new Map(next.map((t) => [t.id, t]));
    setTasks((all) => all.map((t) => byId.get(t.id) ?? t));
    for (const t of next) {
      const prev = before.get(t.id);
      if (prev && prev !== t) void save(prev, t);
    }
  };

  return [tasks, change] as const;
};
