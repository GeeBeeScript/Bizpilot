"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, FileText, FolderKanban, ListChecks, Minus, Workflow } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/app/components/ui/accordion";
import { cn } from "@/lib/utils";
import type { Plan } from "@/types";
import type { PlanCell, comparisonGroups as Groups } from "@/lib/mock/marketing";
import { Ball, Cube, Hills, Sparkle } from "./Shapes";
import { Board, Bolt, ClientBadge, ContractDoc, Envelope, Folder, Gear, IconToken, TaskTile } from "./Objects";
import { CompanionOrb, CompanionTip } from "./Companion";

const Cell = ({ v }: { v: PlanCell }) =>
  v === true ? (
    <Check className="mx-auto size-4 text-[#16866a]" aria-label="Included" />
  ) : v === false ? (
    <Minus className="mx-auto size-4 text-[#a3adbb]" aria-label="Not included" />
  ) : (
    <span>{v}</span>
  );

/** Art stage per plan: tone class + clay objects (decorative) */
const planArt: Record<Plan["id"], { tone: string; node: React.ReactNode }> = {
  starter: {
    tone: "mk-tone-blue",
    node: (
      <>
        <TaskTile size={84} tone="blue" className="mk-bob absolute left-[14%] top-[18%] [--r:-6deg]" />
        <IconToken icon={ListChecks} color="#1f5596" size={40} className="absolute right-[18%] top-[20%] [animation-delay:-2s]" />
        <Ball size={26} tone="peach" className="mk-bob-slow absolute bottom-[14%] right-[34%]" />
      </>
    ),
  },
  growth: {
    tone: "",
    node: (
      <>
        <Board size={128} className="mk-bob-slow absolute left-[10%] top-[16%] [--r:-4deg]" />
        <CompanionOrb size={58} className="mk-bob absolute right-[16%] top-[34%]" />
        <Sparkle size={20} tone="gold" className="mk-twinkle absolute left-[46%] top-[56%]" />
      </>
    ),
  },
  scale: {
    tone: "mk-tone-mint",
    node: (
      <>
        <Gear size={84} tone="mint" className="mk-bob-slow absolute left-[14%] top-[14%]" />
        <Bolt size={52} tone="gold" className="mk-bob absolute right-[22%] top-[22%] [--r:12deg]" />
        <IconToken icon={Workflow} color="#11705a" size={38} className="absolute bottom-[12%] right-[44%] [animation-delay:-4s]" />
      </>
    ),
  },
};

const included = [
  {
    title: "BizPilot AI",
    body: "A companion that answers from your records and asks before it acts.",
    tone: "mk-tone-gold",
    art: (
      <>
        <CompanionOrb size={72} className="mk-bob absolute left-0 top-1" />
        <Sparkle size={22} tone="gold" className="mk-twinkle absolute left-[38%] top-0" />
      </>
    ),
  },
  {
    title: "Clients & projects",
    body: "Unlimited clients, boards, tasks and deadlines in one workspace.",
    tone: "mk-tone-blue",
    art: (
      <>
        <TaskTile size={76} tone="blue" className="mk-bob absolute left-0 top-0 [--r:-6deg]" />
        <IconToken icon={FolderKanban} color="#1f5596" size={36} className="absolute left-[46%] top-[34%] [animation-delay:-2s]" />
      </>
    ),
  },
  {
    title: "Contracts & documents",
    body: "Secure storage, versions and sharing with the right client.",
    tone: "mk-tone-peach",
    art: (
      <>
        <ContractDoc size={62} className="mk-bob-slow absolute left-0 top-0 [--r:-6deg]" />
        <IconToken icon={FileText} color="#ac4719" size={36} className="absolute left-[44%] top-[36%] [animation-delay:-3s]" />
      </>
    ),
  },
  {
    title: "Automations",
    body: "Reminders, hand-offs and follow-ups that run on their own.",
    tone: "mk-tone-mint",
    art: (
      <>
        <Gear size={70} tone="mint" className="mk-bob-slow absolute left-0 top-1" />
        <Bolt size={40} tone="gold" className="mk-bob absolute left-[40%] top-[30%] [--r:12deg]" />
      </>
    ),
  },
];

/** Pricing (Clay-led, matches home): hero + companion cluster, billing toggle with an AI tip, plan cards on
 *  colour-blocked art stages (Growth in ink), "included in every plan" tiles, grouped comparison, FAQ */
export const Pricing = ({
  plans,
  groups,
  faqs,
}: {
  plans: Plan[];
  groups: typeof Groups;
  faqs: { q: string; a: string }[];
}) => {
  const [cycle, setCycle] = useState<"monthly" | "annual">("annual");
  const save = Math.round((1 - plans[0].annual / plans[0].monthly) * 100);
  const freeMonths = Math.round((12 * save) / 100);

  return (
    <>
      <section className="mk-hero pb-10" aria-labelledby="pricing-title">
        <Hills className="mk-hills opacity-70" />

        {/* Right-hand cluster on large screens: the companion among the work each plan covers (decorative) */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-[560px] xl:block">
          <div className="absolute right-[max(4%,calc(50%-600px))] top-[132px] h-[380px] w-[440px]">
            <CompanionOrb size={150} track className="mk-bob absolute left-[36%] top-[24%]" />
            <Folder size={96} tone="blue" className="mk-bob-slow absolute left-[2%] top-[6%] [--r:-8deg]" />
            <ClientBadge size={70} tone="lilac" className="mk-bob absolute right-[6%] top-[0%] [--r:10deg]" />
            <Envelope size={92} tone="peach" className="mk-bob absolute bottom-[6%] left-[4%] [--r:6deg] [animation-delay:-3s]" />
            <Gear size={74} tone="mint" className="mk-bob-slow absolute bottom-[14%] right-[2%]" />
            <Sparkle size={30} tone="gold" className="mk-twinkle absolute right-[30%] top-[10%]" />
            <Bolt size={42} className="mk-bob absolute bottom-[0%] right-[34%] [--r:-10deg] [animation-delay:-5s]" />
          </div>
        </div>

        <div className="mk-container relative text-center xl:text-left">
          <p data-reveal>
            <span className="mk-eyebrow">Pricing</span>
          </p>
          <h1
            id="pricing-title"
            data-reveal
            style={{ ["--i" as string]: 1 }}
            className="mk-h1 mx-auto mt-6 max-w-[13ch] xl:mx-0"
          >
            Simple pricing that <span className="mk-serif text-(--mk-blue)">grows</span> with you.
          </h1>
          <p data-reveal style={{ ["--i" as string]: 2 }} className="mk-lead mx-auto mt-6 max-w-xl xl:mx-0">
            Every plan includes BizPilot AI, client management and projects. Start with a 14-day trial, no card required.
          </p>
          <div
            data-reveal
            style={{ ["--i" as string]: 3 }}
            className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center xl:justify-start"
          >
            <div className="mk-toggle" role="group" aria-label="Billing cycle">
              <button type="button" aria-pressed={cycle === "monthly"} onClick={() => setCycle("monthly")}>
                Monthly
              </button>
              <button type="button" aria-pressed={cycle === "annual"} onClick={() => setCycle("annual")}>
                Annual
                <span className="rounded-full bg-[#e3f4ec] px-2 py-0.5 text-[0.7rem] font-semibold text-[#11705a]">Save {save}%</span>
              </button>
            </div>
            <CompanionTip
              size={36}
              delay={700}
              thinking={["Doing the maths…"]}
              text={`Annual billing saves ${save}%, about ${freeMonths} months on us.`}
              className="text-left"
            />
          </div>
        </div>

        <div className="mk-container relative mt-14">
          <ul className="grid gap-4 lg:grid-cols-3">
            {plans.map((p, i) => {
              const featured = p.id === "growth";
              const price = cycle === "annual" ? p.annual : p.monthly;
              const prev = plans[i - 1];
              const art = planArt[p.id];
              return (
                <li
                  key={p.id}
                  data-reveal
                  style={{ ["--i" as string]: i }}
                  className={cn(
                    "relative flex min-w-0 flex-col overflow-hidden rounded-[28px]",
                    featured
                      ? "mk-dark bg-(--mk-night)! shadow-[0_30px_70px_rgba(10,20,36,0.28)]"
                      : "bg-white shadow-[inset_0_0_0_1px_var(--mk-line),var(--mk-shadow-sm)]",
                  )}
                >
                  {/* Colour-blocked art stage, like the home page panels */}
                  <div
                    aria-hidden
                    className={cn("relative h-36 overflow-hidden", !featured && cn(art.tone, "m-2 mb-0 rounded-[22px] bg-(--tone-bg)"))}
                    style={
                      featured
                        ? { background: "radial-gradient(70% 90% at 70% 10%, rgba(201,164,92,0.32), transparent 70%), radial-gradient(60% 80% at 10% 100%, rgba(58,127,208,0.35), transparent 70%)" }
                        : undefined
                    }
                  >
                    {featured && <div className="mk-grid-bg absolute inset-0 opacity-[0.12]" />}
                    {art.node}
                  </div>
                  {featured && (
                    <span className="absolute right-5 top-5 rounded-full bg-[#f3dca6] px-3 py-1 font-[family-name:var(--mk-mono)] text-[0.64rem] font-bold tracking-[0.14em] text-[#3d2c0c] uppercase">
                      Most popular
                    </span>
                  )}

                  <div className="flex flex-1 flex-col p-7 pt-6 sm:p-8 sm:pt-6">
                    <h2 className="font-heading text-2xl font-semibold tracking-tight">{p.name}</h2>
                    <p className="mt-1 text-(--mk-text-2)">{p.summary}</p>
                    <p className="mt-6 flex items-baseline gap-1.5">
                      <span className="font-heading text-5xl font-semibold tracking-[-0.04em]">${price}</span>
                      <span className="text-(--mk-text-3)">/ month</span>
                    </p>
                    <p className="mt-1 text-sm text-(--mk-text-3)">
                      {cycle === "annual" ? `Billed yearly ($${price * 12})` : "Billed monthly"}
                    </p>
                    <Link
                      href={`/signup?plan=${p.id}`}
                      className={cn("mk-btn mk-btn-lg mt-7 w-full", featured ? "mk-btn-light" : "mk-btn-ink")}
                    >
                      Start free trial <ArrowRight className="mk-arrow" aria-hidden />
                    </Link>
                    <p className="mt-7 text-sm font-semibold">{prev ? `Everything in ${prev.name}, plus:` : "Includes:"}</p>
                    <ul className="mt-3 space-y-2.5 text-[0.95rem]">
                      {p.features.map((f) => (
                        <li key={f} className="flex gap-2.5">
                          <Check className={cn("mt-0.5 size-4 shrink-0", featured ? "text-[#7fe0b6]" : "text-[#16866a]")} aria-hidden />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>

          <div
            data-reveal
            className="mk-tone-lilac relative mt-4 flex flex-col items-start gap-5 overflow-hidden rounded-[28px] bg-(--tone-bg) p-7 sm:flex-row sm:items-center sm:p-8"
          >
            <div className="relative flex-1">
              <h2 className="font-heading text-2xl font-semibold tracking-tight">
                Enterprise <span className="mk-serif text-(--tone-ink)">& custom</span>
              </h2>
              <p className="mt-1 max-w-xl text-(--mk-text-2)">
                Custom limits, SSO, data residency options, a dedicated manager and a security review for your team.
              </p>
            </div>
            <div aria-hidden className="relative hidden h-20 w-40 shrink-0 md:block">
              <Cube size={56} tone="lilac" className="mk-bob-slow absolute left-0 top-2 [--r:8deg]" />
              <ContractDoc size={58} className="mk-bob absolute right-2 -top-1 [--r:-8deg]" />
            </div>
            <Link href="/help" className="mk-btn mk-btn-tone mk-btn-lg relative">
              Talk to us <ArrowRight className="mk-arrow" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* Every plan includes: four pastel tiles, one per product area (gold = AI) */}
      <section className="mk-section pb-0!" aria-labelledby="includes-title">
        <div className="mk-container">
          <h2 id="includes-title" data-reveal className="mk-h2 mx-auto max-w-3xl text-center">
            Included in <span className="mk-serif text-(--mk-blue)">every</span> plan.
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {included.map((c, i) => (
              <li
                key={c.title}
                data-reveal
                style={{ ["--i" as string]: i }}
                className={cn("relative flex min-w-0 flex-col overflow-hidden rounded-[24px] bg-(--tone-bg) p-6", c.tone)}
              >
                <div aria-hidden className="relative mb-6 h-24">
                  {c.art}
                </div>
                <h3 className="mk-h3 text-[1.08rem]!">{c.title}</h3>
                <p className="mt-1.5 text-[0.94rem] text-(--mk-text-2)">{c.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mk-section" aria-labelledby="compare-title">
        <div className="mk-container">
          <h2 id="compare-title" data-reveal className="mk-h2 mb-10 text-center">
            Compare plans <span className="mk-serif text-(--mk-blue)">side by side</span>
          </h2>
          <div data-reveal className="overflow-x-auto rounded-[24px] bg-white shadow-[inset_0_0_0_1px_var(--mk-line)]">
            <table className="mk-compare w-full min-w-160 border-collapse">
              <caption className="sr-only">Plan comparison</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-[34%] align-bottom">
                    <span className="sr-only">Feature</span>
                  </th>
                  {plans.map((p) => (
                    <th key={p.id} scope="col" className="py-6! align-bottom">
                      <span className="block font-heading text-lg font-semibold tracking-tight">{p.name}</span>
                      <span className="block text-sm font-normal text-(--mk-text-3)">
                        ${cycle === "annual" ? p.annual : p.monthly}/mo
                      </span>
                      <Link
                        href={`/signup?plan=${p.id}`}
                        className={cn("mk-btn mk-btn-sm mt-3", p.id === "growth" ? "mk-btn-ink" : "mk-btn-white")}
                      >
                        Start trial
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {groups.map((g) => (
                  <Fragment key={g.group}>
                    <tr className="bg-(--mk-porcelain) hover:bg-(--mk-porcelain)!">
                      <th scope="colgroup" colSpan={4} className="mk-mono text-left! text-(--mk-text-3)">
                        {g.group}
                      </th>
                    </tr>
                    {g.rows.map((r) => (
                      <tr key={r.feature}>
                        <th scope="row" className="font-medium">
                          {r.feature}
                        </th>
                        {r.values.map((v, i) => (
                          <td key={i} className="text-(--mk-text-2)">
                            <Cell v={v} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="pb-[clamp(72px,10vw,128px)]" aria-labelledby="faq-title">
        <div className="mk-container grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div data-reveal className="relative">
            <CompanionOrb size={64} track className="mk-bob mb-6 hidden lg:block" />
            <h2 id="faq-title" className="mk-h2">
              Questions, <span className="mk-serif text-(--mk-blue)">answered</span>
            </h2>
            <p className="mk-lead mt-4 max-w-sm">
              Can&apos;t find what you need?{" "}
              <Link href="/help" className="mk-link">
                Talk to our team
              </Link>
            </p>
          </div>
          <Accordion data-reveal className="rounded-[24px] bg-white px-6 shadow-[inset_0_0_0_1px_var(--mk-line)]">
            {faqs.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="py-5 text-left font-heading hover:no-underline text-[1.02rem] font-medium">{f.q}</AccordionTrigger>
                <AccordionContent className="pb-5 text-(--mk-text-2)">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  );
};
