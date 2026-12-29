"use client";

import { useRouter } from "@/app/components/shell/AppLink";
import { ClipboardPlus, FolderPlus, Upload, UserRoundPlus, Workflow, type LucideIcon } from "lucide-react";
import { useQuickCreate, type CreateKind } from "@/context/quickCreateContext";
import { CompanionOrb } from "@/app/components/marketing/Companion";

type Action = { label: string; hint: string; icon?: LucideIcon; kind?: CreateKind; href?: string };

const actions: Action[] = [
  { label: "New client", hint: "Add a company", icon: UserRoundPlus, kind: "client" },
  { label: "New project", hint: "Start an engagement", icon: FolderPlus, kind: "project" },
  { label: "New task", hint: "Capture a to-do", icon: ClipboardPlus, kind: "task" },
  { label: "Upload document", hint: "Contracts, briefs…", icon: Upload, kind: "document" },
  { label: "Ask AI", hint: "About your work", href: "/u/ai" },
  { label: "Automation", hint: "Let it run itself", icon: Workflow, href: "/u/automations" },
];

/** Prominent shortcuts (§12.13). Brand-only on the dashboard: neutral tiles, sapphire icon chips. */
const QuickActions = () => {
  const { openCreate } = useQuickCreate();
  const router = useRouter();
  return (
    // Container query: on narrow columns (phones) tiles stack icon over text so labels aren't truncated
    <div className="@container">
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
      {actions.map((a) => (
        <button
          key={a.label}
          onClick={() => (a.kind ? openCreate(a.kind) : router.push(a.href!))}
          className="glass group/qa relative flex min-w-0 flex-col items-start gap-2 overflow-hidden @sm:flex-row @sm:items-center @sm:gap-3 rounded-xl px-3 py-3 text-left outline-none transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:lift focus-visible:ring-2 focus-visible:ring-ring/50 active:translate-y-0 active:scale-[0.98]"
        >
          {a.icon ? (
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-blue transition-transform duration-200 group-hover/qa:-rotate-6 group-hover/qa:scale-105 dark:bg-info/15 dark:text-info">
              <a.icon className="size-4" aria-hidden />
            </span>
          ) : (
            // Ask AI: the companion itself, not an icon
            <CompanionOrb size={36} className="shrink-0 transition-transform duration-200 group-hover/qa:scale-110" />
          )}
          <span className="w-full min-w-0">
            <span className="block truncate text-[0.85rem] font-semibold text-heading">{a.label}</span>
            <span className="block truncate text-xs text-muted-foreground">{a.hint}</span>
          </span>
        </button>
      ))}
    </div>
    </div>
  );
};

export default QuickActions;
