import Link from "next/link";
import { ArrowRight, FolderKanban, LifeBuoy, Sparkles, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { CompanionOrb } from "./Companion";
import { Hills, Sparkle } from "./Shapes";
import { ContractDoc, Folder, Gear, TaskTile } from "./Objects";

const destinations = [
  { title: "Product tour", body: "Projects, documents, automations and the client portal.", href: "/#product", icon: FolderKanban, tone: "mk-tone-blue" },
  { title: "BizPilot AI", body: "Meet the companion that works alongside your team.", href: "/#ai", icon: Sparkles, tone: "mk-tone-gold" },
  { title: "Pricing", body: "Simple plans with a 14-day free trial.", href: "/pricing", icon: Tag, tone: "mk-tone-mint" },
  { title: "Help center", body: "Guides, answers and a way to reach us.", href: "/help", icon: LifeBuoy, tone: "mk-tone-peach" },
];

/**
 * 404 (Clay-style): a giant "4 [companion] 4" where the AI orb stands in for the zero, looking
 * puzzled while its eyes follow the pointer, surrounded by work objects that have "wandered off".
 * Then a clear way back: home, dashboard, and four popular destinations.
 */
export const NotFoundSection = () => (
  <section className="mk-hero pb-[clamp(72px,10vw,128px)]" aria-labelledby="nf-title">
    <Hills className="mk-hills" />

    {/* Lost work objects drifting at the edges (decorative) */}
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-[680px] md:block">
      <ContractDoc size={96} className="mk-bob absolute left-[7%] top-[150px] [--r:-16deg]" />
      <Folder size={92} tone="blue" className="mk-bob-slow absolute bottom-[8%] left-[11%] [--r:10deg]" />
      <TaskTile size={100} tone="mint" className="mk-bob absolute right-[8%] top-[170px] [--r:14deg] [animation-delay:-3s]" />
      <Gear size={70} tone="peach" className="mk-bob-slow absolute bottom-[12%] right-[12%]" />
      <Sparkle size={26} tone="gold" className="mk-twinkle absolute left-[22%] top-[120px]" />
      <Sparkle size={18} tone="gold" className="mk-twinkle absolute right-[24%] top-[300px] [animation-delay:-1.5s]" />
    </div>

    <div className="mk-container relative text-center">
      <p>
        <span className="mk-eyebrow">Error 404</span>
      </p>

      {/* The orb is the zero */}
      <div
        aria-hidden
        className="mt-6 flex items-center justify-center gap-[0.06em] font-heading text-[clamp(6.5rem,22vw,14rem)] leading-none font-semibold tracking-[-0.06em] text-(--mk-ink) select-none"
      >
        <span>4</span>
        <CompanionOrb size={92} thinking track className="mk-bob sm:hidden" />
        <CompanionOrb size={168} thinking track className="mk-bob hidden sm:block" />
        <span>4</span>
      </div>

      <h1 id="nf-title" className="mk-h1 mx-auto mt-8 max-w-[16ch]">
        This page has wandered <span className="mk-serif text-(--mk-blue)">off</span>.
      </h1>
      <p className="mk-lead mx-auto mt-5 max-w-xl">
        The link may be broken, or the page may have moved. Even our companion couldn&apos;t find it, but it can point
        you somewhere useful.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="mk-btn mk-btn-ink mk-btn-lg">
          Back to home <ArrowRight className="mk-arrow" aria-hidden />
        </Link>
        <Link href="/u/dashboard" className="mk-btn mk-btn-white mk-btn-lg">
          Go to dashboard
        </Link>
      </div>

      <nav aria-label="Popular pages" className="mx-auto mt-16 max-w-5xl text-left">
        <p className="mk-mono mb-4 text-center text-(--mk-text-3)">Popular places</p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.map((d) => (
            <li key={d.href} className="min-w-0">
              <Link href={d.href} className={cn("mk-card mk-card-hover group flex h-full flex-col gap-3 p-5", d.tone)}>
                <span className="grid size-10 place-items-center rounded-xl bg-(--tone-chip) text-(--tone-ink)">
                  <d.icon className="size-[18px]" aria-hidden />
                </span>
                <span className="mk-h3 flex items-center gap-1.5 text-[1.02rem]!">
                  {d.title}
                  <ArrowRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                </span>
                <span className="text-[0.92rem] text-(--mk-text-2)">{d.body}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </section>
);
