import Link from "next/link";
import { ArrowRight, BookOpen, LifeBuoy, Quote, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { AICompanion } from "./AICompanion";
import { CompanionOrb } from "./Companion";
import { DEMO_HREF } from "./MarketingHeader";
import { ControlSection } from "./ControlSection";
import { scenes } from "./Scenes";
import { Showcase } from "./Showcase";
import { Hills } from "./Shapes";
import { Bolt, Calendar, ContractDoc, Gear, TaskTile } from "./Objects";
import { customerLogos, customerStats, panels, testimonials } from "@/lib/mock/marketing";

/* ---------- Hero ---------- */

const Hero = () => (
  <section className="mk-hero pb-20 sm:pb-28" aria-labelledby="hero-title">
    <Hills className="mk-hills" />

    {/* Right-hand cluster on large screens: the AI companion among the work it helps with (decorative) */}
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-[640px] xl:block">
      <div className="absolute right-[max(4%,calc(50%-600px))] top-[150px] h-[420px] w-[460px]">
        <CompanionOrb size={170} track className="mk-bob absolute left-[34%] top-[26%]" />
        <ContractDoc size={92} className="mk-bob-slow absolute left-[2%] top-[4%]" style={{ ["--r" as string]: "-9deg" }} />
        <Calendar size={80} tone="peach" day="28" className="mk-bob absolute right-[2%] top-[2%]" style={{ ["--r" as string]: "8deg" }} />
        <TaskTile size={112} tone="mint" className="mk-bob absolute left-[0%] bottom-[8%]" style={{ ["--r" as string]: "6deg" }} />
        <Gear size={78} tone="blue" className="mk-bob-slow absolute right-[4%] bottom-[12%]" />
        <Bolt size={44} className="mk-bob absolute right-[30%] bottom-[0%]" style={{ ["--r" as string]: "-10deg" }} />
      </div>
    </div>

    <div className="mk-container relative text-center xl:text-left">
      {/* Below xl the right-hand cluster is hidden: the AI companion leads the headline, framed by the work it helps with (decorative) */}
      <div aria-hidden data-reveal style={{ ["--i" as string]: 0 }} className="pointer-events-none relative mx-auto -mt-6 mb-3 h-[116px] max-w-[400px] sm:-mt-4 sm:mb-5 sm:h-[150px] sm:max-w-[560px] xl:hidden">
        <ContractDoc size={58} className="mk-bob-slow absolute left-[3%] top-[30%] sm:left-[6%]" style={{ ["--r" as string]: "-10deg" }} />
        <CompanionOrb size={84} track className="mk-bob absolute left-1/2 top-[8%] -translate-x-1/2 sm:hidden" />
        <CompanionOrb size={112} track className="mk-bob absolute left-1/2 top-[4%] hidden -translate-x-1/2 sm:block" />
        <Bolt size={28} className="mk-bob absolute right-[28%] top-[2%] sm:right-[33%]" style={{ ["--r" as string]: "-12deg" }} />
        <Calendar size={52} tone="peach" day="28" className="mk-bob absolute right-[4%] top-[22%] sm:right-[7%]" style={{ ["--r" as string]: "9deg" }} />
      </div>
      <h1 id="hero-title" data-reveal style={{ ["--i" as string]: 1 }} className="mk-h1 mx-auto max-w-[14ch] xl:mx-0">
        Run your client work from <span className="mk-serif text-(--mk-blue)">one</span> place.
      </h1>
      <p data-reveal style={{ ["--i" as string]: 2 }} className="mk-lead mx-auto mt-6 max-w-[36rem] xl:mx-0">
        Clients, projects, documents and automations in a single workspace, with an AI assistant that answers from
        your own records and asks before it acts.
      </p>
      <div data-reveal style={{ ["--i" as string]: 3 }} className="mt-8 flex flex-wrap justify-center gap-3 xl:justify-start">
        <Link href="/signup" className="mk-btn mk-btn-ink mk-btn-lg">
          Start free trial <ArrowRight className="mk-arrow" aria-hidden />
        </Link>
        <Link href={DEMO_HREF} className="mk-btn mk-btn-white mk-btn-lg">
          Try demo
        </Link>
      </div>
      <div className="relative mx-auto mt-4 max-w-[400px] sm:max-w-[560px] xl:mx-0 xl:max-w-none">
        <p data-reveal style={{ ["--i" as string]: 4 }} className="text-sm text-(--mk-text-3)">
          14-day trial · No card required
        </p>
        {/* Lower frame for the small-screen hero: tasks and automations flank the trial note */}
        <div aria-hidden className="pointer-events-none xl:hidden">
          <TaskTile size={60} tone="mint" className="mk-bob absolute left-[2%] top-[-6px] sm:left-[4%]" style={{ ["--r" as string]: "7deg" }} />
          <Gear size={50} tone="blue" className="mk-bob-slow absolute right-[4%] top-[2px] sm:right-[6%]" />
        </div>
      </div>

      <div data-reveal style={{ ["--i" as string]: 5 }} className="mt-16 text-left">
        <Showcase />
      </div>
    </div>
  </section>
);

/* ---------- Social proof (pill logos mixed with stats, LaunchDarkly-style) ---------- */

const LogoStrip = () => {
  const items = customerLogos.flatMap((l, i) => {
    const stat = customerStats[i % customerStats.length];
    return i % 3 === 1 ? [{ kind: "logo" as const, ...l }, { kind: "stat" as const, ...stat, key: `${stat.value}-${i}` }] : [{ kind: "logo" as const, ...l }];
  });
  const track = (hidden?: boolean) => (
    <ul className="mk-marquee-track" aria-hidden={hidden || undefined}>
      {items.map((it, i) =>
        it.kind === "logo" ? (
          <li key={`${it.name}-${i}`} className="mk-logo-pill">
            <span className={cn("text-[1.15rem] tracking-tight", it.className)}>{it.name}</span>
          </li>
        ) : (
          <li key={it.key} className={cn("mk-stat-pill", it.tone)}>
            <span className="font-heading text-xl font-semibold tracking-tight">{it.value}</span>
            <span className="text-[0.78rem] leading-tight opacity-80">{it.label}</span>
          </li>
        ),
      )}
    </ul>
  );
  return (
    <section className="pt-4 pb-6" aria-label="Customers">
      <p className="mk-mono mb-6 text-center text-(--mk-text-3)">Trusted by 2,000+ service teams</p>
      <div className="mk-marquee">
        {track()}
        {track(true)}
      </div>
    </section>
  );
};

/* ---------- Colour-blocked feature panels (Clay-style) ---------- */

const Panels = () => (
  <section id="product" className="scroll-mt-24 pb-6" aria-labelledby="panels-title">
    <div className="mk-container">
      <h2 id="panels-title" data-reveal className="mk-h2 mx-auto mb-12 max-w-3xl text-center">
        Everything your client work needs, <span className="mk-serif text-(--mk-blue)">in one place</span>.
      </h2>
      {panels.map((p) => {
        const Scene = scenes[p.id];
        return (
          <article key={p.id} id={p.id} data-reveal className={cn("mk-panel scroll-mt-24", p.tone)} aria-labelledby={`${p.id}-title`}>
            <div className="flex flex-col">
              <p>
                <span className="mk-eyebrow">{p.eyebrow}</span>
              </p>
              <h3 id={`${p.id}-title`} className="mk-h2 mt-6 max-w-[16ch]">
                {p.title} <span className="mk-accent">{p.accent}</span>
              </h3>
              <p className="mt-5 max-w-md text-[1.02rem] text-(--mk-text-2)">{p.body}</p>
              <ul className="mt-6 space-y-2 text-[0.95rem] text-(--mk-text-1)">
                {p.points.map((pt) => (
                  <li key={pt} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-(--tone-ink)" />
                    {pt}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-10">
                <div className="mk-proof">
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-white font-heading text-sm font-semibold text-(--tone-ink) shadow-[inset_0_0_0_1px_var(--mk-line)]">
                    {p.proof.company.slice(0, 1)}
                  </span>
                  <p>
                    <b>{p.proof.company}</b> {p.proof.result}
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <Link href="/signup" className="mk-btn mk-btn-tone">
                    Start free trial <ArrowRight className="mk-arrow" aria-hidden />
                  </Link>
                  <Link href={p.more.href} className="mk-btn mk-btn-white">
                    {p.more.label}
                  </Link>
                </div>
              </div>
            </div>
            <div className="mk-stage" aria-hidden>
              <Scene />
            </div>
          </article>
        );
      })}
    </div>
  </section>
);

/* ---------- Testimonials ---------- */

const Testimonials = () => (
  <section className="mk-section overflow-hidden" aria-labelledby="quotes-title">
    <div className="mk-container">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <h2 id="quotes-title" data-reveal className="mk-h2 max-w-xl">
          Hear from teams that <span className="mk-serif text-(--mk-blue)">run</span> on Managely.
        </h2>
        <Link href="/signup" className="mk-link">
          Start your free trial <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      <ul className="mk-scroller" aria-label="Customer stories">
        {testimonials.map((t) => (
          <li key={t.name} className={cn("mk-card flex flex-col p-7", t.tone)}>
            <div className="flex items-center justify-between">
              <span className="font-heading text-lg font-semibold tracking-tight">{t.company}</span>
              <Quote className="size-6 text-(--tone-ink) opacity-60" aria-hidden />
            </div>
            <blockquote className="mt-5 flex-1 text-[1.05rem] leading-relaxed text-(--mk-text-1)">“{t.quote}”</blockquote>
            <div className="mt-6 rounded-2xl bg-(--tone-bg) p-4 text-(--tone-ink)">
              <p className="font-heading text-3xl font-semibold tracking-tight">{t.stat.value}</p>
              <p className="text-sm">{t.stat.label}</p>
            </div>
            <p className="mt-5 text-sm">
              <b className="font-semibold">{t.name}</b>
              <span className="text-(--mk-text-3)"> · {t.role}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ---------- Resources ---------- */

const resources = [
  { href: "/docs", label: "Docs", title: "Get set up in an afternoon", body: "Guides for clients, projects, AI and automations.", icon: BookOpen, tone: "mk-tone-blue" },
  { href: "/security", label: "Security", title: "How we protect your data", body: "Encryption, permissions, regions and audit trails.", icon: ShieldCheck, tone: "mk-tone-mint" },
  { href: "/help", label: "Help center", title: "Answers when you need them", body: "Billing, accounts and a real person when you need one.", icon: LifeBuoy, tone: "mk-tone-peach" },
];

const Resources = () => (
  <section className="pb-[clamp(72px,10vw,128px)]" aria-labelledby="res-title">
    <div className="mk-container">
      <h2 id="res-title" data-reveal className="mk-h2 mb-10 text-center">
        Learn more about <span className="mk-serif text-(--mk-blue)">Managely</span>
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {resources.map((r, i) => (
          <li key={r.href} data-reveal style={{ ["--i" as string]: i }}>
            <Link href={r.href} className={cn("mk-card mk-card-hover group flex h-full flex-col p-6", r.tone)}>
              <span className="grid size-11 place-items-center rounded-xl bg-(--tone-bg) text-(--tone-ink)">
                <r.icon className="size-5" aria-hidden />
              </span>
              <span className="mk-mono mt-6 text-(--mk-text-3)">{r.label}</span>
              <span className="mk-h3 mt-2">{r.title}</span>
              <span className="mt-2 text-(--mk-text-2)">{r.body}</span>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-(--tone-ink)">
                Read more <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ---------- Closing call to action (shared with pricing) ---------- */

export const FinalCTA = () => (
  <section className="mk-container pb-[clamp(72px,10vw,128px)]" aria-labelledby="cta-title">
    <div
      data-reveal
      className="relative overflow-hidden rounded-[clamp(24px,3vw,40px)] px-6 py-20 text-center text-white sm:px-12"
      style={{ background: "radial-gradient(80% 90% at 50% 0%, #3a7fd0 0%, #1f4f84 48%, #0c2a4a 100%)" }}
    >
      <div aria-hidden className="mk-grid-bg absolute inset-0 opacity-[0.18]" />
      <ContractDoc size={86} className="mk-bob-slow absolute top-12 left-[7%] hidden md:block" style={{ ["--r" as string]: "-8deg" }} />
      <TaskTile size={104} tone="mint" className="mk-bob absolute bottom-12 left-[12%] hidden lg:block" />
      <Gear size={80} tone="peach" className="mk-bob-slow absolute right-[9%] bottom-10 hidden md:block" />
      <CompanionOrb size={110} track className="mk-bob absolute top-10 right-[10%] hidden lg:block" />
      <div className="relative">
        <h2 id="cta-title" className="mk-h2 mx-auto max-w-3xl text-white!">
          Your whole client business, <span className="mk-serif text-[#f3dca6]">finally</span> in one place.
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-[1.08rem] text-white/75">
          Set up your workspace in minutes. Bring your clients, projects and documents with you.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/signup" className="mk-btn mk-btn-light mk-btn-lg">
            Start free trial <ArrowRight className="mk-arrow" aria-hidden />
          </Link>
          <Link href="/pricing" className="mk-btn mk-btn-outline-dark mk-btn-lg">
            See pricing
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export const HomePage = () => (
  <>
    <Hero />
    <LogoStrip />
    <AICompanion />
    <Panels />
    <div className="py-[clamp(48px,6vw,80px)]">
      <ControlSection />
    </div>
    <Testimonials />
    <Resources />
    <FinalCTA />
  </>
);
