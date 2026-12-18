"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Brain,
  Check,
  CircleCheck,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Search,
  Sparkles,
  UserGroup,
  Workflow,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CompanionTip } from "./Companion";

/* ---------- Small building blocks for the mock product UI ---------- */

const Avatar = ({ i, c }: { i: string; c: string }) => (
  <span
    className="grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white ring-2 ring-white"
    style={{ background: c }}
  >
    {i}
  </span>
);

const Status = ({ tone, children }: { tone: "green" | "blue" | "amber" | "gray" | "gold"; children: React.ReactNode }) => (
  <span
    className={cn(
      "inline-flex h-5 items-center gap-1 rounded-full px-2 text-[11px] font-medium",
      tone === "green" && "bg-[#e3f4ec] text-[#11705a]",
      tone === "blue" && "bg-[#e3eefa] text-[#1f5596]",
      tone === "amber" && "bg-[#fbf0dd] text-[#8a5a12]",
      tone === "gray" && "bg-[#eef1f5] text-[#4f5d70]",
      tone === "gold" && "bg-[#faf1dc] text-[#80612a]",
    )}
  >
    {children}
  </span>
);

const nav = [LayoutDashboard, UserGroup, FolderKanban, FileText, Workflow, Brain];

/** App-like window frame: mini sidebar + breadcrumb bar */
const Window = ({ crumb, active, children }: { crumb: string; active: number; children: React.ReactNode }) => (
  <div className="mk-window flex h-full">
    <aside className="hidden w-[56px] shrink-0 flex-col items-center gap-1.5 border-r border-(--mk-line) bg-(--mk-porcelain) py-3 sm:flex">
      <span className="mk-logo-mark mb-2 size-7! rounded-lg!" aria-hidden>
        <span className="text-[11px] font-bold">B</span>
      </span>
      {nav.map((Icon, i) => (
        <span
          key={i}
          className={cn(
            "grid size-8 place-items-center rounded-lg text-[#8a96a8]",
            i === active && "bg-white text-(--tone-ink) shadow-[inset_0_0_0_1px_var(--mk-line)]",
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
      ))}
    </aside>
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="mk-window-bar">
        <span className="truncate">
          {crumb.split(" / ").map((c, i, a) => (
            <span key={c} className={i === a.length - 1 ? "font-medium text-(--mk-text-1)" : undefined}>
              {c}
              {i < a.length - 1 && <span className="px-1.5 text-[#b4bdca]">/</span>}
            </span>
          ))}
        </span>
        <span className="ml-auto hidden h-7 w-44 items-center gap-2 rounded-lg bg-white px-2.5 text-[12px] shadow-[inset_0_0_0_1px_var(--mk-line)] md:flex">
          <Search className="size-3.5" aria-hidden /> Search or ask AI
          <kbd className="ml-auto font-mono text-[10px] text-[#9aa5b5]">⌘K</kbd>
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden p-4 text-[13px] sm:p-5">{children}</div>
    </div>
  </div>
);

/* ---------- One screen per tab ---------- */

const ProjectsScreen = () => {
  const cols: { t: string; n: number; cards: { k: string; title: string; a: [string, string]; due: string; tag?: [string, "amber" | "green" | "blue" | "gray"] }[] }[] = [
    { t: "To do", n: 4, cards: [
      { k: "WEB-41", title: "Homepage copy review", a: ["SM", "#2f74c7"], due: "Thu", tag: ["Client", "blue"] },
      { k: "WEB-44", title: "Collect brand assets", a: ["JO", "#d0662f"], due: "Fri" },
    ] },
    { t: "In progress", n: 3, cards: [
      { k: "WEB-38", title: "Build pricing page", a: ["AK", "#36b887"], due: "Today", tag: ["High", "amber"] },
      { k: "WEB-39", title: "CMS migration", a: ["SM", "#2f74c7"], due: "Mon" },
    ] },
    { t: "Review", n: 2, cards: [
      { k: "WEB-35", title: "Accessibility audit", a: ["RL", "#8b78ee"], due: "Wed", tag: ["Waiting on client", "gray"] },
    ] },
    { t: "Done", n: 12, cards: [
      { k: "WEB-31", title: "Sitemap approved", a: ["JO", "#d0662f"], due: "✓", tag: ["Approved", "green"] },
    ] },
  ];
  return (
    <Window crumb="Projects / Northwind · Website relaunch" active={2}>
      <div className="mb-3 flex items-center gap-2">
        <span className="font-heading text-[15px] font-semibold text-(--mk-text-1)">Website relaunch</span>
        <Status tone="green">On track</Status>
        <span className="ml-auto flex -space-x-1.5">
          <Avatar i="SM" c="#2f74c7" />
          <Avatar i="AK" c="#36b887" />
          <Avatar i="JO" c="#d0662f" />
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {cols.map((c, ci) => (
          <div key={c.t} className={cn("rounded-xl bg-(--mk-porcelain) p-2", ci > 1 && "hidden lg:block")}>
            <p className="mb-2 flex items-center gap-1.5 px-1 text-[12px] font-medium text-(--mk-text-2)">
              {c.t} <span className="text-[#9aa5b5]">{c.n}</span>
            </p>
            <div className="space-y-2">
              {c.cards.map((card) => (
                <div key={card.k} className="rounded-lg bg-white p-2.5 shadow-[inset_0_0_0_1px_var(--mk-line),0_1px_2px_rgba(18,35,60,0.05)]">
                  <p className="font-mono text-[10px] text-[#9aa5b5]">{card.k}</p>
                  <p className="mt-0.5 leading-snug font-medium text-(--mk-text-1)">{card.title}</p>
                  <div className="mt-2 flex items-center gap-1.5">
                    {card.tag && <Status tone={card.tag[1]}>{card.tag[0]}</Status>}
                    <span className="ml-auto text-[11px] text-[#8a96a8]">{card.due}</span>
                    <Avatar i={card.a[0]} c={card.a[1]} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Window>
  );
};

const DocumentsScreen = () => {
  const rows: [string, string, string, React.ReactNode][] = [
    ["Master services agreement.pdf", "Northwind", "2.4 MB", <Status key="a" tone="green">Ready</Status>],
    ["Q3 requirements.docx", "Halcyon & Co", "880 KB", <Status key="b" tone="green">Ready</Status>],
    ["Brand guidelines.pdf", "Brightline", "14 MB", <Status key="c" tone="blue">Indexing</Status>],
    ["Invoice schedule.xlsx", "Northwind", "64 KB", <Status key="d" tone="green">Ready</Status>],
    ["Statement of work v2.pdf", "Meridian", "1.1 MB", <Status key="e" tone="amber">Needs review</Status>],
  ];
  return (
    <Window crumb="Documents / All files" active={3}>
      <div className="mb-3 flex items-center gap-2">
        <span className="font-heading text-[15px] font-semibold text-(--mk-text-1)">Documents</span>
        <span className="rounded-full bg-(--mk-porcelain) px-2 text-[11px] text-(--mk-text-3)">128</span>
      </div>
      <div className="overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_var(--mk-line)]">
        <div className="grid grid-cols-[1fr_auto] gap-3 bg-(--mk-porcelain) px-3 py-2 text-[11px] font-medium text-(--mk-text-3) md:grid-cols-[1.6fr_1fr_0.6fr_0.8fr]">
          <span>Name</span>
          <span className="hidden md:block">Client</span>
          <span className="hidden md:block">Size</span>
          <span>Status</span>
        </div>
        {rows.map(([n, c, s, st]) => (
          <div key={n} className="grid grid-cols-[1fr_auto] items-center gap-3 border-t border-(--mk-line) px-3 py-2.5 md:grid-cols-[1.6fr_1fr_0.6fr_0.8fr]">
            <span className="flex min-w-0 items-center gap-2 font-medium text-(--mk-text-1)">
              <span className="grid size-6 shrink-0 place-items-center rounded-md bg-[#fdf0e8] text-[#ac4719]">
                <FileText className="size-3.5" aria-hidden />
              </span>
              <span className="truncate">{n}</span>
            </span>
            <span className="hidden text-(--mk-text-2) md:block">{c}</span>
            <span className="hidden text-(--mk-text-3) md:block">{s}</span>
            <span>{st}</span>
          </div>
        ))}
      </div>
    </Window>
  );
};

const AIScreen = () => (
  <Window crumb="BizPilot AI / New conversation" active={5}>
    <div className="mx-auto flex h-full max-w-xl flex-col gap-3">
      <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-(--mk-ink) px-3.5 py-2.5 text-white">
        Which clients need attention before Friday?
      </div>
      <div className="rounded-2xl rounded-bl-md bg-[#fbf6ea] p-3.5 shadow-[inset_0_0_0_1px_rgba(201,164,92,0.35)]">
        <p className="mb-2 flex items-center gap-1.5 text-[12px] font-medium text-[#80612a]">
          <Sparkles className="size-3.5" aria-hidden /> BizPilot AI · read 42 records
        </p>
        <ul className="space-y-1.5 text-(--mk-text-1)">
          <li><b className="font-semibold">Northwind</b>: invoice 30 days overdue, and their SOW renews on the 28th.</li>
          <li><b className="font-semibold">Meridian</b>: 3 tasks waiting on client approval since Monday.</li>
          <li><b className="font-semibold">Brightline</b>: no contact logged in 21 days.</li>
        </ul>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {["INV-2026-010", "MSA.pdf · p.4", "WEB-35"].map((s) => (
            <span key={s} className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] text-(--mk-text-2) shadow-[inset_0_0_0_1px_var(--mk-line)]">
              {s}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-auto flex items-center gap-2 rounded-xl bg-(--mk-porcelain) px-3 py-2.5 text-(--mk-text-3) shadow-[inset_0_0_0_1px_var(--mk-line)]">
        Ask a follow-up…
        <span className="ml-auto grid size-7 place-items-center rounded-lg bg-(--mk-gold) text-white">
          <Sparkles className="size-3.5" aria-hidden />
        </span>
      </div>
    </div>
  </Window>
);

/** Flow node used by the automations screen */
const FlowNode = ({ k, label, detail, icon: Icon }: { k: string; label: string; detail: string; icon: typeof Zap }) => (
  <div className="w-full max-w-[220px] rounded-xl bg-white p-2.5 shadow-[inset_0_0_0_1px_var(--mk-line),0_2px_6px_rgba(18,35,60,0.06)]">
    <p className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-wider text-[#11705a] uppercase">
      <Icon className="size-3" aria-hidden /> {k}
    </p>
    <p className="mt-1 font-medium text-(--mk-text-1)">{label}</p>
    <p className="text-[11px] text-(--mk-text-3)">{detail}</p>
  </div>
);
const AutomationsScreen = () => {
  return (
    <Window crumb="Automations / New client onboarding" active={4}>
      <div className="relative h-full rounded-xl bg-[radial-gradient(circle,#d5dde8_1px,transparent_1px)] [background-size:16px_16px] p-3">
        <div className="flex h-full flex-col items-center justify-center gap-2 md:flex-row md:gap-0">
          <FlowNode k="Trigger" label="Client created" detail="Any new client" icon={Zap} />
          <span className="h-4 w-px bg-[#9fd9bf] md:h-px md:w-8" aria-hidden />
          <FlowNode k="Condition" label="Status is Onboarding" detail="client.status" icon={Workflow} />
          <span className="h-4 w-px bg-[#9fd9bf] md:h-px md:w-8" aria-hidden />
          <div className="flex w-full max-w-[220px] flex-col gap-2">
            <FlowNode k="Action" label="Create 6 tasks" detail="Template: Onboarding" icon={Check} />
            <FlowNode k="Action" label="Send welcome email" detail="To primary contact" icon={Inbox} />
          </div>
        </div>
      </div>
    </Window>
  );
};

const PortalScreen = () => (
  <Window crumb="Client portal / Meridian" active={1}>
    <div className="grid h-full gap-3 md:grid-cols-[1.2fr_1fr]">
      <div className="space-y-2">
        <p className="font-heading text-[15px] font-semibold text-(--mk-text-1)">Welcome back, Dana</p>
        <p className="text-(--mk-text-3)">2 items need your approval</p>
        {[
          ["Homepage design · v3", "Review requested", "amber"],
          ["Statement of work v2", "Signature needed", "amber"],
          ["Sitemap", "Approved Tue", "green"],
        ].map(([t, s, tone]) => (
          <div key={t} className="flex items-center gap-2.5 rounded-xl bg-white p-2.5 shadow-[inset_0_0_0_1px_var(--mk-line)]">
            <span className="grid size-7 place-items-center rounded-lg bg-[#f1eefc] text-[#4f3fb5]">
              <FileText className="size-3.5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-(--mk-text-1)">{t}</span>
              <Status tone={tone as "amber" | "green"}>{s}</Status>
            </span>
          </div>
        ))}
      </div>
      <div className="hidden rounded-xl bg-(--mk-porcelain) p-3 md:block">
        <p className="text-[12px] font-medium text-(--mk-text-2)">Project progress</p>
        <p className="mt-1 font-heading text-3xl font-semibold tracking-tight text-(--mk-text-1)">72%</p>
        <div className="mt-2 h-2 rounded-full bg-white shadow-[inset_0_0_0_1px_var(--mk-line)]">
          <div className="h-full w-[72%] rounded-full bg-[#8b78ee]" />
        </div>
        <ul className="mt-3 space-y-1.5 text-[12px] text-(--mk-text-2)">
          <li className="flex items-center gap-1.5"><CircleCheck className="size-3.5 text-[#11705a]" aria-hidden /> Discovery</li>
          <li className="flex items-center gap-1.5"><CircleCheck className="size-3.5 text-[#11705a]" aria-hidden /> Design</li>
          <li className="flex items-center gap-1.5"><span className="size-3.5 rounded-full border-2 border-[#8b78ee]" aria-hidden /> Build</li>
        </ul>
      </div>
    </div>
  </Window>
);

/* ---------- Floating side cards (desktop only) ---------- */

const FloatLeft = ({ children }: { children: React.ReactNode }) => (
  <div className="mk-float bottom-10 -left-6 z-10 hidden w-56 p-3.5 text-[12.5px] xl:block xl:-left-16">{children}</div>
);
const FloatRight = ({ children }: { children: React.ReactNode }) => (
  <div className="mk-float -right-6 top-16 z-10 hidden w-60 p-3.5 text-[12.5px] xl:block xl:-right-16">{children}</div>
);

export const showcaseTabs = [
  {
    id: "projects", tip: { text: "WEB-38 is due today and blocks launch. Move the review to Thursday?", thinking: "Checking the board\u2026" }, label: "Projects & tasks", tone: "mk-tone-blue", icon: FolderKanban, screen: ProjectsScreen,
    left: (
      <FloatLeft>
        <p className="font-medium text-(--mk-text-1)">Milestone · Launch</p>
        <div className="mt-2 h-1.5 rounded-full bg-[#e3eefa]"><div className="h-full w-[72%] rounded-full bg-[#3d82d6]" /></div>
        <p className="mt-1.5 text-(--mk-text-3)">72% · due in 9 days</p>
      </FloatLeft>
    ),
    right: (
      <FloatRight>
        <p className="text-(--mk-text-3)">Client health</p>
        <p className="mt-1 flex items-center gap-2 font-medium text-(--mk-text-1)">Northwind <Status tone="green">Healthy</Status></p>
        <p className="mt-1 flex items-center gap-2 font-medium text-(--mk-text-1)">Meridian <Status tone="amber">At risk</Status></p>
      </FloatRight>
    ),
  },
  {
    id: "documents", tip: { text: "Brand guidelines.pdf is still indexing. I'll tell you when it's searchable.", thinking: "Reading new files\u2026" }, label: "Contracts & docs", tone: "mk-tone-peach", icon: FileText, screen: DocumentsScreen,
    right: (
      <FloatRight>
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#80612a]"><Sparkles className="size-3" aria-hidden /> Extracted from MSA.pdf</p>
        <dl className="mt-2 space-y-1.5">
          {[["Renewal", "28 Feb 2027"], ["Payment terms", "Net 30"], ["Notice period", "60 days"]].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-2"><dt className="text-(--mk-text-3)">{k}</dt><dd className="font-medium text-(--mk-text-1)">{v}</dd></div>
          ))}
        </dl>
      </FloatRight>
    ),
  },
  {
    id: "ai", tip: { text: "Want me to draft the Northwind follow-up for you to review?", thinking: "Preparing a draft\u2026" }, label: "BizPilot AI", tone: "mk-tone-gold", icon: Sparkles, screen: AIScreen,
    left: (
      <FloatLeft>
        <p className="text-[11px] font-medium text-[#80612a]">Proposed action</p>
        <p className="mt-1 font-medium text-(--mk-text-1)">Create follow-up task for Northwind invoice</p>
        <div className="mt-2.5 flex gap-1.5">
          <span className="rounded-lg bg-(--mk-ink) px-2.5 py-1 text-[11px] text-white">Approve</span>
          <span className="rounded-lg px-2.5 py-1 text-[11px] text-(--mk-text-2) shadow-[inset_0_0_0_1px_var(--mk-line)]">Dismiss</span>
        </div>
      </FloatLeft>
    ),
  },
  {
    id: "automations", tip: { text: "3 runs failed on a missing contact. Fix the client record?", thinking: "Reading run history\u2026" }, label: "Automations", tone: "mk-tone-mint", icon: Workflow, screen: AutomationsScreen,
    right: (
      <FloatRight>
        <p className="text-(--mk-text-3)">Last 30 days</p>
        <p className="mt-1 font-heading text-2xl font-semibold tracking-tight text-(--mk-text-1)">412 runs</p>
        <p className="mt-1 flex items-center gap-1.5 text-[#11705a]"><CircleCheck className="size-3.5" aria-hidden /> 99.2% succeeded</p>
      </FloatRight>
    ),
  },
  {
    id: "portal", tip: { text: "Dana approved the sitemap. Unlock the build milestone?", thinking: "Checking approvals\u2026" }, label: "Client portal", tone: "mk-tone-lilac", icon: UserGroup, screen: PortalScreen,
    left: (
      <FloatLeft>
        <p className="font-medium text-(--mk-text-1)">Dana approved “Sitemap”</p>
        <p className="mt-1 text-(--mk-text-3)">Meridian · 2 min ago</p>
      </FloatLeft>
    ),
  },
] as const;

/** Hero use-case tabs that switch the product screen below them */
export const Showcase = () => {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = showcaseTabs[active];
  const Screen = tab.screen;

  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + showcaseTabs.length) % showcaseTabs.length;
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div className={tab.tone}>
      <div role="tablist" aria-label="Product areas" className="mk-tabs" onKeyDown={onKey}>
        {showcaseTabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`${base}-t${i}`}
            aria-selected={i === active}
            aria-controls={`${base}-p`}
            tabIndex={i === active ? 0 : -1}
            className={cn("mk-tab", t.tone)}
            onClick={() => setActive(i)}
          >
            <t.icon aria-hidden /> {t.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${base}-p`}
        aria-labelledby={`${base}-t${active}`}
        className="relative mx-auto mt-6 h-[400px] max-w-[1040px] sm:h-[440px]"
      >
        <div aria-hidden className="absolute -inset-x-6 -inset-y-5 -z-0 rounded-[32px] bg-(--tone-chip) opacity-60 transition-colors duration-300 sm:-inset-x-10" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab.id}
            className="relative h-full"
            initial={reduce ? false : { opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.995 }}
            transition={{ duration: reduce ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <Screen />
            {"left" in tab && tab.left}
            {"right" in tab && tab.right}
            <CompanionTip
              key={`tip-${tab.id}`}
              text={tab.tip.text}
              thinking={[tab.tip.thinking]}
              size={44}
              delay={250}
              className="absolute right-4 bottom-4 z-20 hidden sm:flex"
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
