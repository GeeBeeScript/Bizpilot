"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import Link from "next/link";
import { ArrowRight, Check, Eye, History, KeyRound, LockKeyhole, ShieldCheck, Sparkles, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type Step = {
  title: string;
  body: string;
  href: string;
  icon: typeof ShieldCheck;
  gradient: string;
  card: React.ReactNode;
};

const roles: [string, boolean, boolean, boolean][] = [
  ["Owner", true, true, true],
  ["Admin", true, true, true],
  ["Manager", true, true, false],
  ["Member", true, false, false],
];

const steps: Step[] = [
  {
    title: "Everyone sees exactly what their role allows.",
    body: "Owners, admins, managers and members each get the right access, enforced on every request, not just hidden in the interface.",
    href: "/security",
    icon: KeyRound,
    gradient: "linear-gradient(135deg,#3d82d6,#36b887)",
    card: (
      <div className="mk-dark-card w-[min(100%,300px)] p-4 text-[12.5px]">
        <p className="mb-2.5 text-[13px] font-medium">Documents · permissions</p>
        <div className="grid grid-cols-[1fr_repeat(3,40px)] gap-y-2 text-center">
          <span />
          {["View", "Edit", "Delete"].map((h) => (
            <span key={h} className="text-[10.5px] text-[#8fa0b8]">{h}</span>
          ))}
          {roles.map(([r, ...cells]) => (
            <div key={r} className="contents">
              <span className="text-left">{r}</span>
              {cells.map((c, i) =>
                c ? (
                  <Check key={i} className="mx-auto size-4 text-[#7fe0b6]" aria-label="Allowed" />
                ) : (
                  <Minus key={i} className="mx-auto size-4 text-[#53627a]" aria-label="Not allowed" />
                ),
              )}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "AI proposes. People decide.",
    body: "Managely AI drafts tasks, emails and status changes, but nothing runs until someone on your team approves it.",
    href: "/docs",
    icon: Sparkles,
    gradient: "linear-gradient(135deg,#d9b263,#f2864f)",
    card: (
      <div className="mk-dark-card w-[min(100%,300px)] p-4 text-[12.5px]">
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#e6c886]">
          <Sparkles className="size-3.5" aria-hidden /> Waiting for approval
        </p>
        <p className="mt-1.5 text-[14px] font-medium">Email Meridian about the overdue SOW signature</p>
        <p className="mt-1 text-[#8fa0b8]">Drafted from 3 sources · 2 min ago</p>
        <div className="mt-3 flex gap-2">
          <span className="rounded-lg bg-white px-3 py-1.5 text-[12px] font-medium text-[#0a1424]">Approve</span>
          <span className="rounded-lg px-3 py-1.5 text-[12px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)]">Edit</span>
        </div>
      </div>
    ),
  },
  {
    title: "Every change is on the record.",
    body: "A searchable activity trail shows who changed what and when, across clients, projects, documents and automations.",
    href: "/security",
    icon: History,
    gradient: "linear-gradient(135deg,#8b78ee,#3d82d6)",
    card: (
      <ul className="mk-dark-card w-[min(100%,300px)] space-y-2.5 p-4 text-[12.5px]">
        {[
          ["AK", "completed WEB-38", "2m"],
          ["SM", "shared SOW v2 with client", "14m"],
          ["AI", "drafted follow-up (approved by JO)", "1h"],
          ["RL", "changed Dana to Viewer", "3h"],
        ].map(([who, what, when]) => (
          <li key={what} className="flex items-center gap-2.5">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 text-[10px] font-semibold">{who}</span>
            <span className="min-w-0 flex-1 truncate">{what}</span>
            <span className="text-[#8fa0b8]">{when}</span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: "Clients only see what you share.",
    body: "Internal notes stay internal. Mark a file or update as client-visible, and preview exactly what the client will see first.",
    href: "/security",
    icon: Eye,
    gradient: "linear-gradient(135deg,#36b887,#8b78ee)",
    card: (
      <div className="mk-dark-card w-[min(100%,300px)] space-y-2.5 p-4 text-[12.5px]">
        {[
          ["Statement of work v2.pdf", true],
          ["Internal pricing notes", false],
          ["Homepage design v3", true],
        ].map(([n, on]) => (
          <div key={n as string} className="flex items-center gap-2.5">
            <span className="min-w-0 flex-1 truncate">{n}</span>
            <span className={cn("flex h-5 w-9 items-center rounded-full p-0.5", on ? "bg-[#36b887]" : "bg-white/15")}>
              <span className={cn("size-4 rounded-full bg-white transition-transform", on && "translate-x-4")} />
            </span>
          </div>
        ))}
        <p className="pt-1 text-[11px] text-[#8fa0b8]">2 of 3 visible to Meridian</p>
      </div>
    ),
  },
  {
    title: "Encrypted, in the region you choose.",
    body: "TLS in transit, AES-256 at rest, and your data stays in the EU or US region you pick at signup. Export everything at any time.",
    href: "/security",
    icon: LockKeyhole,
    gradient: "linear-gradient(135deg,#f2864f,#f07bb2)",
    card: (
      <div className="mk-dark-card w-[min(100%,300px)] p-4 text-[12.5px]">
        <p className="flex items-center gap-2 text-[14px] font-medium">
          <ShieldCheck className="size-4 text-[#7fe0b6]" aria-hidden /> Data protection
        </p>
        <dl className="mt-3 space-y-2">
          {[["At rest", "AES-256"], ["In transit", "TLS 1.2+"], ["Region", "EU · Frankfurt"], ["Backups", "Daily, 30 days"]].map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <dt className="text-[#8fa0b8]">{k}</dt>
              <dd className="font-mono text-[11.5px]">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    ),
  },
];

/**
 * Where stacked cards pin (px from the viewport top) and how much of each earlier card peeks out.
 * Mirrors the --stick / --peek values on .mk-stack-card in marketing.css. Returns null when the
 * window is too short to stack (e.g. a phone in landscape), where cards scroll normally.
 */
const pin = () => {
  if (!window.matchMedia("(min-height: 560px)").matches) return null;
  return window.matchMedia("(min-width: 1024px)").matches ? { stick: 112, peek: 18 } : { stick: 84, peek: 10 };
};

/**
 * LaunchDarkly-style dark band: sticky heading on the left; on the right, cards that pin and
 * stack on top of each other as you scroll. The active number changes at the exact moment
 * a card locks into its stacked position (all widths; very short windows scroll normally).
 */
export const ControlSection = () => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  // Zero-height markers sit in normal flow just before each card, so their position is where
  // the card *would* be; a card is stacked once its marker reaches the card's pin line.
  const markers = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const p = pin();
        let next = 0;
        markers.current.forEach((m, i) => {
          if (!m) return;
          const line = p ? p.stick + i * p.peek + 1 : window.innerHeight * 0.5;
          if (m.getBoundingClientRect().top <= line) next = i;
        });
        setActive(next);
      });
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const goTo = (i: number) => (e: React.MouseEvent) => {
    const m = markers.current[i];
    if (!m) return;
    e.preventDefault();
    const p = pin();
    const offset = p ? p.stick + i * p.peek : 96;
    window.scrollTo({ top: m.getBoundingClientRect().top + window.scrollY - offset + 2, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section className="mk-dark mk-dark-rounded mk-section" aria-labelledby="control-title">
      <div className="mk-container grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="mk-mono text-(--mk-text-3)">Trust & control</p>
          <h2 id="control-title" className="mk-h2 mt-4">
            Stay in control of <span className="mk-serif text-[#e6c886]">every</span> change.
          </h2>
          <p className="mk-lead mt-5 max-w-md">
            Speed is only useful if you can trust it. Managely keeps people in charge of clients, data and AI.
          </p>
          <ol className="mt-8 flex flex-wrap gap-2" aria-label="Sections">
            {steps.map((s, i) => (
              <li key={s.title}>
                <a
                  href={`#control-${i}`}
                  onClick={goTo(i)}
                  className="mk-step-num"
                  data-active={i === active || undefined}
                  aria-current={i === active ? "step" : undefined}
                  aria-label={`${String(i + 1).padStart(2, "0")}: ${s.title}`}
                >
                  {String(i + 1).padStart(2, "0")}
                </a>
              </li>
            ))}
          </ol>
        </div>

        <div className="pb-4">
          {steps.map((s, i) => (
            <Fragment key={s.title}>
              <div
                id={`control-${i}`}
                aria-hidden
                className="scroll-mt-28"
                ref={(el) => {
                  markers.current[i] = el;
                }}
              />
              <article
                className="mk-stack-card mb-6 last:mb-0"
                style={{ "--i": i } as React.CSSProperties}
                data-under={i < active || undefined}
              >
                <h3 className="mk-h3 flex items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg text-white" style={{ background: s.gradient }}>
                    <s.icon className="size-4" aria-hidden />
                  </span>
                  {s.title}
                </h3>
                <div className="mt-5 grid items-center gap-5 sm:mt-6 sm:gap-6 md:grid-cols-[0.8fr_1.2fr]">
                  <div>
                    <p className="text-(--mk-text-2)">{s.body}</p>
                    <Link href={s.href} className="mk-btn mk-btn-sm mk-btn-outline-dark mt-5">
                      Learn more <ArrowRight className="mk-arrow" aria-hidden />
                    </Link>
                  </div>
                  <div className="relative grid min-h-[196px] grid-cols-1 place-items-center overflow-hidden rounded-2xl p-4 sm:min-h-[240px] sm:p-6" style={{ background: s.gradient }}>
                    <div className="mk-grid-bg absolute inset-0 opacity-50" aria-hidden />
                    <div className="relative flex w-full justify-center">{s.card}</div>
                  </div>
                </div>
              </article>
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
};
