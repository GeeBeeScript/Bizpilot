"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { BellRing, Check, FileSearch, PenLine, ShieldCheck } from "lucide-react";
import { AskBox } from "./AskBox";
import { CompanionOrb, SparkLoader, ThinkingText } from "./Companion";
import { Board, Calendar, ClientBadge, ContractDoc, Gear, TaskTile } from "./Objects";

type Sat = {
  id: string;
  label: string;
  x: number;
  y: number;
  art: React.ReactNode;
  doing: string[];
  found: string;
  next: string;
};

/* Satellites: the work the companion keeps an eye on (positions in % of the stage) */
const sats: Sat[] = [
  { id: "contract", label: "Contracts", x: 15, y: 21, art: <ContractDoc size={62} />, doing: ["Reading MSA.pdf…", "Checking clauses…"], found: "Northwind renews in 72 days, with a 60-day notice period.", next: "Add a reminder for 28 Dec?" },
  { id: "tasks", label: "Tasks", x: 85, y: 19, art: <TaskTile size={92} tone="blue" />, doing: ["Checking 38 open tasks…", "Following dependencies…"], found: "3 tasks are blocking the website launch.", next: "Reassign WEB-38 to Amara?" },
  { id: "projects", label: "Projects", x: 14, y: 70, art: <Board size={118} />, doing: ["Scanning Website relaunch…", "Comparing to the plan…"], found: "Website relaunch is 4 days behind. Review is the bottleneck.", next: "Draft a status update for the client?" },
  { id: "automations", label: "Automations", x: 87, y: 60, art: <Gear size={70} tone="mint" />, doing: ["Watching onboarding runs…", "Reading run logs…"], found: "1 onboarding run failed: the client had no primary contact.", next: "Retry once a contact is added?" },
  { id: "clients", label: "Clients", x: 50, y: 9, art: <ClientBadge size={56} tone="lilac" />, doing: ["Reviewing Meridian…", "Reading recent emails…"], found: "Meridian hasn't replied in 9 days, and 2 approvals are waiting.", next: "Draft a friendly follow-up?" },
  { id: "calendar", label: "Deadlines", x: 76, y: 90, art: <Calendar size={58} tone="peach" day="14" />, doing: ["Looking at this week…", "Checking milestones…"], found: "2 milestones moved this week. Brightline hasn't been told.", next: "Send them the new dates?" },
];

const ORB = { x: 50, y: 45 };

const caps = [
  { icon: FileSearch, title: "Reads everything you file", body: "Contracts, briefs and spreadsheets become answers with page-level sources." },
  { icon: BellRing, title: "Keeps watch, quietly", body: "Deadlines, blockers and quiet clients are flagged before they become problems." },
  { icon: PenLine, title: "Drafts the next step", body: "Tasks, follow-up emails and client updates, written in your voice." },
  { icon: ShieldCheck, title: "Always asks first", body: "Nothing changes until someone approves it, and it only sees what you can see." },
];

/** Centrepiece: the companion orb surrounded by the work it helps with, visiting each in turn */
export const AICompanion = () => {
  const reduce = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  /** index whose result is showing; any other active index is still "working" */
  const [foundFor, setFoundFor] = useState<number | null>(null);
  const [manual, setManual] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Each visit: "working" (loader) → "found" (result); then move to the next item
  useEffect(() => {
    if (!visible) return;
    // Reduced motion: show the result straight away and never auto-advance
    const t1 = setTimeout(() => setFoundFor(active), reduce ? 0 : 1500);
    const t2 = manual || reduce ? undefined : setTimeout(() => setActive((a) => (a + 1) % sats.length), 4200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [active, manual, reduce, visible]);

  const sat = sats[active];
  const shown = foundFor === active ? "found" : "working";
  const look = { x: Math.max(-1, Math.min(1, (sat.x - ORB.x) / 40)), y: Math.max(-1, Math.min(1, (sat.y - ORB.y) / 40)) };

  return (
    <section id="ai" className="mk-section mk-tone-gold scroll-mt-20" aria-labelledby="ai-title">
      <div className="mk-container">
        <div className="mx-auto max-w-3xl text-center">
          <p data-reveal>
            <span className="mk-eyebrow">Managely AI</span>
          </p>
          <h2 id="ai-title" data-reveal style={{ ["--i" as string]: 1 }} className="mk-h2 mt-6">
            A companion that works <span className="mk-serif text-(--mk-gold-ink)">alongside</span> you, on everything.
          </h2>
          <p data-reveal style={{ ["--i" as string]: 2 }} className="mk-lead mx-auto mt-5 max-w-2xl">
            Managely AI lives across your clients, projects, tasks, documents and automations. It notices what needs
            attention, explains why, and prepares the next step for you to approve.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div data-reveal className="relative">
          <div ref={stage} className="mk-ai-stage h-[480px] sm:h-[580px]">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
              {sats.map((s, i) => (
                <line
                  key={s.id}
                  x1={ORB.x}
                  y1={ORB.y}
                  x2={s.x}
                  y2={s.y}
                  vectorEffect="non-scaling-stroke"
                  stroke="#c99a45"
                  strokeWidth={i === active ? 2 : 1.2}
                  strokeOpacity={i === active ? 0.9 : 0.28}
                  strokeDasharray={i === active ? undefined : "3 6"}
                  className={i === active ? "mk-flow" : undefined}
                />
              ))}
            </svg>

            {sats.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className="mk-sat"
                // clamp keeps edge labels (Tasks, Automations) inside the stage on phones
                style={{ left: `clamp(46px, ${s.x}%, calc(100% - 46px))`, top: `${s.y}%` }}
                aria-pressed={i === active}
                aria-label={`${s.label}: show what Managely AI found`}
                onClick={() => {
                  setManual(true);
                  setActive(i);
                }}
              >
                <span className="mk-sat-glow" aria-hidden />
                <span className="origin-bottom scale-[0.72] sm:scale-100">{s.art}</span>
                <span className="mk-sat-label">{s.label}</span>
              </button>
            ))}

            <div className="absolute" style={{ left: `${ORB.x}%`, top: `${ORB.y}%`, transform: "translate(-50%, -50%)" }}>
              <CompanionOrb size={170} thinking={shown === "working"} look={look} className="mk-bob" />
            </div>

          </div>

            {/* Result card: below the stage on phones, over it (under the orb) from sm up */}
            <div
              className="mk-tip relative mt-3 w-full rounded-2xl p-3.5 text-[13px] sm:absolute sm:top-[62%] sm:left-1/2 sm:mt-0 sm:w-[300px] sm:-translate-x-1/2"
              aria-live="polite"
            >
              <p className="mk-mono mb-1.5 text-[0.62rem]! text-(--mk-gold-ink)">{sat.label}</p>
              {shown === "working" ? (
                <p className="flex items-center gap-2">
                  <SparkLoader size={15} />
                  <ThinkingText key={sat.id} phrases={sat.doing} />
                </p>
              ) : (
                <>
                  <p className="flex gap-1.5 text-(--mk-text-1)">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-[#16866a]" aria-hidden />
                    {sat.found}
                  </p>
                  <p className="mt-2 flex items-center justify-between gap-2 border-t border-(--mk-line) pt-2 text-(--mk-text-2)">
                    {sat.next}
                    <span className="rounded-md bg-(--mk-ink) px-2 py-0.5 text-[11px] font-medium text-white">Approve</span>
                  </p>
                </>
              )}
            </div>
          </div>

          <ul className="grid content-start gap-3">
            {caps.map((c, i) => (
              <li key={c.title} data-reveal style={{ ["--i" as string]: i }} className="mk-card flex gap-4 p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl text-white" style={{ background: "linear-gradient(145deg,#e7c06a,#b38937)" }}>
                  <c.icon className="size-[18px]" aria-hidden />
                </span>
                <span>
                  <span className="mk-h3 block text-[1.05rem]!">{c.title}</span>
                  <span className="mt-1 block text-[0.94rem] text-(--mk-text-2)">{c.body}</span>
                </span>
              </li>
            ))}
            <li data-reveal style={{ ["--i" as string]: 4 }} className="flex items-center gap-3 rounded-[22px] bg-(--tone-bg) p-5 text-[0.94rem] text-(--tone-ink)">
              <SparkLoader size={18} />
              <ThinkingText phrases={["Reading 128 documents…", "Watching 42 projects…", "Drafting 3 follow-ups…", "Waiting for your approval…"]} />
            </li>
          </ul>
        </div>

        <div className="mt-16">
          <h3 data-reveal className="mk-h3 mb-6 text-center">
            Try asking it something
          </h3>
          <div data-reveal style={{ ["--i" as string]: 1 }}>
            <AskBox />
          </div>
        </div>
      </div>
    </section>
  );
};
