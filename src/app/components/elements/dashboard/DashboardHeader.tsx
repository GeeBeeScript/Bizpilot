"use client";

import { useState } from "react";
import { Calendar, ChevronDown, LayoutGrid, RotateCw } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { greeting } from "@/lib/date";
import { cn } from "@/lib/utils";
import { CompanionOrb } from "@/app/components/marketing/Companion";
import { Sparkle } from "@/app/components/marketing/Shapes";
import { Calendar as CalendarArt, TaskTile } from "@/app/components/marketing/Objects";

const ranges = ["Today", "Last 7 days", "Last 30 days", "This quarter"];

type Props = {
  firstName: string;
  summary: React.ReactNode;
  customizing: boolean;
  onCustomize: () => void;
};

/** Dashboard header (§12.2): greeting, context summary, date range, refresh, customize */
const DashboardHeader = ({
  firstName,
  summary,
  customizing,
  onCustomize,
}: Props) => {
  const [range, setRange] = useState("Last 7 days");
  const [refreshing, setRefreshing] = useState(false);
  const [updated, setUpdated] = useState("Updated 2m ago");

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      setUpdated("Updated just now");
    }, 900);
  };

  return (
    <section className="bp-hero relative isolate flex flex-col gap-4 overflow-hidden rounded-2xl px-5 py-5 sm:px-6 md:flex-row md:items-end md:justify-between md:py-6">
      <div className="relative z-10 flex min-w-0 items-center gap-3.5">
        {/* The companion greets you (small screens get the orb inline; lg+ shows it in the scene) */}
        <CompanionOrb size={46} track className="shrink-0 lg:hidden" />
        <div className="min-w-0 space-y-1">
          <h1
            className="font-heading text-[1.45rem] leading-tight font-semibold tracking-tight text-heading md:text-[1.75rem]"
            suppressHydrationWarning
          >
            {greeting()}, {firstName}
          </h1>
          <p className="text-sm text-muted-foreground">{summary}</p>
        </div>
      </div>
      {/* Background scene, top-right; fades out behind the controls */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-80 lg:block [mask-image:linear-gradient(to_bottom,black_45%,transparent_90%)]">
        <div className="bp-stage-dots absolute inset-0" />
        <CompanionOrb size={66} track className="mk-bob absolute right-[150px] -top-2" />
        <TaskTile size={46} tone="blue" className="mk-bob-slow absolute right-6 top-2 [--r:10deg]" />
        <CalendarArt size={38} tone="peach" day="28" className="mk-bob absolute right-[84px] top-[30px] [--r:-8deg]" />
        <Sparkle size={13} tone="gold" className="mk-twinkle absolute right-[236px] top-[18px]" />
      </div>
      <div className="relative z-10 flex flex-wrap items-center gap-2">
        <span className="text-xs text-subtle max-sm:hidden" aria-live="polite">
          {refreshing ? "Refreshing…" : updated}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground"
          onClick={refresh}
          disabled={refreshing}
          aria-label="Refresh dashboard"
        >
          <RotateCw className={cn(refreshing && "animate-spin")} />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="secondary" className="h-8 gap-2 px-3">
                <Calendar className="text-muted-foreground" /> {range}{" "}
                <ChevronDown className="text-muted-foreground" />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuRadioGroup
              value={range}
              onValueChange={(v) => setRange(v as string)}
            >
              {ranges.map((r) => (
                <DropdownMenuRadioItem key={r} value={r}>
                  {r}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          variant={customizing ? "default" : "outline"}
          className="h-8"
          onClick={onCustomize}
          aria-pressed={customizing}
        >
          <LayoutGrid /> {customizing ? "Customizing" : "Customize"}
        </Button>
      </div>
    </section>
  );
};

export default DashboardHeader;
