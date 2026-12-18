"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CompanionOrb } from "@/app/components/marketing/Companion";

/**
 * Floating "you're in the demo" pill: says the data is sample data, offers sign-up, and
 * collapses to the companion so it never covers work. Sits above the mobile bottom nav.
 */
const DemoBadge = () => {
  const [open, setOpen] = useState(true);
  return (
    <div className="mk-art pointer-events-none fixed right-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 md:right-5 md:bottom-5">
      {open ? (
        <div className="glass-strong elev-3 pointer-events-auto flex items-center gap-2.5 rounded-full py-1.5 pr-1.5 pl-2 text-sm animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
          <CompanionOrb size={26} className="shrink-0" />
          <span className="min-w-0 leading-tight">
            <span className="block font-semibold text-heading">
              Demo<span className="hidden sm:inline"> workspace</span>
            </span>
            <span className="hidden text-xs text-muted-foreground sm:block">Sample data · nothing you change is saved</span>
          </span>
          <Link
            href="/signup"
            className="group/cta ml-1 inline-flex h-8 items-center gap-1 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.16)] transition-[transform,background-color] duration-150 hover:bg-primary/88 active:scale-[0.97]"
          >
            Start free <ArrowRight className="size-3.5 transition-transform group-hover/cta:translate-x-0.5" aria-hidden />
          </Link>
          <button
            onClick={() => setOpen(false)}
            aria-label="Hide demo banner"
            className="grid size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          aria-label="Show demo banner"
          className={cn("pointer-events-auto rounded-full transition-transform duration-200 hover:scale-110 active:scale-95")}
        >
          <CompanionOrb size={40} />
        </button>
      )}
    </div>
  );
};

export default DemoBadge;
