"use client";

import { usePathname } from "@/app/components/shell/AppLink";
import { Settings, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { adminNavGroups, allNavItems, areaFor, navGroups, portalNavGroups, type Area, type NavItem } from "@/app/components/shell/nav";
import { Ball, Cube, Pill, Ring, Sheets, Sparkle } from "@/app/components/marketing/Shapes";
import { Board, Bolt, Calendar, ClientBadge, ContractDoc, Envelope, Folder, Gear, TaskTile } from "@/app/components/marketing/Objects";
import { CompanionOrb } from "@/app/components/marketing/Companion";

/** Current product area, from the URL (same rule the shell uses for data-area on <main>) */
export const useArea = (): Area => areaFor(usePathname());

/** Nav group + icon for the current page, e.g. { group: "Work", icon: FolderOpen }. Knows the app, admin and portal navs. */
const useNavMeta = (): { group: string; label: string; icon: LucideIcon } => {
  const pathname = usePathname();
  const seg = pathname.split("/").filter(Boolean);
  const family = seg.includes("admin") ? adminNavGroups : seg.includes("portal") ? portalNavGroups : navGroups;
  const area = areaFor(pathname);

  // The longest nav href that contains this URL wins ("/admin/organizations" beats "/admin")
  let hit: { group: string; item: NavItem } | undefined;
  for (const g of family)
    for (const item of g.items)
      if ((pathname === item.href || pathname.startsWith(`${item.href}/`)) && (!hit || item.href.length > hit.item.href.length))
        hit = { group: g.label, item };
  if (hit) return { group: hit.group, label: hit.item.label, icon: hit.item.icon };

  // No direct match (e.g. a portal project page): borrow the area's icon from the main nav
  if (area !== "brand") {
    const own = family.flatMap((g) => g.items.map((item) => ({ g, item }))).find((x) => x.item.area === area);
    if (own) return { group: own.g.label, label: own.item.label, icon: own.item.icon };
    const any = allNavItems.find((i) => i.area === area);
    if (any) return { group: family[0].label, label: any.label, icon: any.icon };
  }
  if (pathname.includes("settings")) return { group: "Organization", label: "Settings", icon: Settings };
  const first = family[0].items[0];
  return { group: family[0].label, label: first.label, icon: first.icon };
};

/** Eyebrow pill above a page title: area icon on its tile + the nav group, e.g. "Work" */
export const AreaEyebrow = ({ label, className }: { label?: React.ReactNode; className?: string }) => {
  const meta = useNavMeta();
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-card/80 py-0.5 pr-2.5 pl-0.5 text-[0.7rem] font-medium tracking-wide text-area-ink shadow-[0_0_0_1px_var(--area-line)] backdrop-blur-sm",
        className,
      )}
    >
      <span className="grid size-5 place-items-center rounded-full bg-area text-white dark:text-background">
        <Icon className="size-3" aria-hidden />
      </span>
      {label ?? meta.group}
    </span>
  );
};

/* Clay-style scenes per area (decorative). They sit in the hero's top-right corner, bleeding off the
   edge, and fade out towards the bottom so the action buttons in front stay clean. */
const scenes: Record<Area, React.ReactNode> = {
  projects: (
    <>
      <Board size={92} className="mk-bob-slow absolute right-[140px] -top-3.5 [--r:-5deg]" />
      <TaskTile size={50} tone="blue" className="mk-bob absolute right-5 top-2 [--r:8deg]" />
      <Sparkle size={14} tone="gold" className="mk-twinkle absolute right-[104px] top-[58px]" />
    </>
  ),
  clients: (
    <>
      <ClientBadge size={58} tone="lilac" className="mk-bob absolute right-[150px] -top-2 [--r:-6deg]" />
      <Envelope size={66} tone="blue" className="mk-bob-slow absolute right-4 top-1.5 [--r:8deg]" />
      <Ball size={16} tone="lilac" className="mk-bob-slow absolute right-[116px] top-[58px]" />
    </>
  ),
  tasks: (
    <>
      <TaskTile size={70} tone="peach" className="mk-bob absolute right-[140px] -top-3 [--r:-6deg]" />
      <Calendar size={54} tone="peach" day="28" className="mk-bob-slow absolute right-5 top-2 [--r:8deg]" />
      <Ball size={14} tone="gold" className="mk-bob absolute right-[104px] top-[60px]" />
    </>
  ),
  documents: (
    <>
      <ContractDoc size={56} className="mk-bob absolute right-[150px] -top-5 [--r:-8deg]" />
      <Folder size={64} tone="peach" className="mk-bob-slow absolute right-4 top-1.5 [--r:6deg]" />
      <Sparkle size={14} tone="gold" className="mk-twinkle absolute right-[112px] top-[56px]" />
    </>
  ),
  automations: (
    <>
      <Gear size={64} tone="mint" className="mk-bob-slow absolute right-[140px] -top-4" />
      <Bolt size={40} tone="mint" className="mk-bob absolute right-6 top-2.5 [--r:12deg]" />
      <Pill length={44} thickness={16} tone="mint" className="mk-bob absolute right-[92px] top-[54px] [--r:-10deg]" />
    </>
  ),
  ai: (
    <>
      <CompanionOrb size={70} track className="mk-bob absolute right-[124px] -top-2" />
      <Sparkle size={16} tone="gold" className="mk-twinkle absolute right-10 top-3" />
      <Sparkle size={11} tone="gold" className="mk-twinkle absolute right-[220px] top-[46px] [animation-delay:-1.4s]" />
    </>
  ),
  reports: (
    <>
      <Sheets size={84} className="mk-bob-slow absolute right-[130px] -top-5" />
      <Ring size={44} tone="blue" className="mk-bob absolute right-5 top-2" />
      <Cube size={26} tone="sapphire" className="mk-bob-slow absolute right-[100px] top-[56px] [--r:8deg]" />
    </>
  ),
  team: (
    <>
      <ClientBadge size={54} tone="mint" className="mk-bob absolute right-[150px] -top-2 [--r:-6deg]" />
      <ClientBadge size={46} tone="blue" className="mk-bob-slow absolute right-[72px] -top-1 [--r:8deg]" />
      <ClientBadge size={34} tone="peach" className="mk-bob absolute right-4 top-3 [--r:-4deg]" />
    </>
  ),
  brand: (
    <>
      <Gear size={60} tone="blue" className="mk-bob-slow absolute right-[140px] -top-4" />
      <Cube size={38} tone="sapphire" className="mk-bob absolute right-6 top-2.5 [--r:10deg]" />
      <Sparkle size={14} tone="gold" className="mk-twinkle absolute right-[104px] top-[56px]" />
    </>
  ),
};

/** Background stage of a page hero (lg+ only). Fades out at the bottom, behind the actions. */
export const AreaScene = ({ area: forced, className }: { area?: Area; className?: string }) => {
  const current = useArea();
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-80 lg:block [mask-image:linear-gradient(to_bottom,black_50%,transparent_92%)]",
        className,
      )}
    >
      <div className="bp-stage-dots absolute inset-0" />
      {scenes[forced ?? current]}
    </div>
  );
};
