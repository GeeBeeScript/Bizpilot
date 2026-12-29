import Link from "@/app/components/shell/AppLink";
import { cn } from "@/lib/utils";
import { ArrowRight, Minus, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import type { Tone } from "./Chips";
import type { Area } from "@/app/components/shell/nav";
import { CountUp } from "./CountUp";

type MetricCardProps = {
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "flat";
  sentiment?: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  tone?: Exclude<Tone, "neutral" | "sapphire">;
  href?: string;
  variant?: "glass" | "solid";
  /** Colour the card by a product area (e.g. "clients" → purple). Overrides tone for the icon. */
  area?: Area;
  className?: string;
};

const iconTones = {
  info: "bg-info/14 text-info",
  success: "bg-success/14 text-success",
  warning: "bg-warning/16 text-warning",
  danger: "bg-danger/12 text-danger",
  ai: "bg-ai/18 text-ai",
};

const sentimentText = {
  positive: "text-success",
  negative: "text-danger",
  neutral: "text-muted-foreground",
};

/** KPI card — no charts by design (spec §12.3). Whole card drills down when href is given. */
export const MetricCard = ({
  label,
  value,
  delta,
  trend = "flat",
  sentiment = "neutral",
  icon: Icon,
  tone = "info",
  href,
  variant = "glass",
  area,
  className,
}: MetricCardProps) => {
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  // A name (e.g. "Top client") instead of a figure: smaller, wraps to two lines, never overflows
  const isText = !/\d/.test(value);
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 pt-1 text-[0.8rem] leading-snug font-semibold text-muted-foreground">{label}</p>
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-lg transition-transform duration-200 group-hover/metric:-rotate-6 group-hover/metric:scale-105",
            area ? "bg-area-chip text-area-ink" : iconTones[tone],
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      {isText ? (
        <div
          className="mt-1.5 line-clamp-2 text-base leading-snug font-semibold tracking-tight break-words text-heading @[11rem]:text-lg"
          title={value}
        >
          {value}
        </div>
      ) : (
        <div className="tabular mt-1 truncate text-[1.35rem] leading-tight font-semibold tracking-tight text-heading @[11rem]:text-[1.6rem]">
          <CountUp value={value} />
        </div>
      )}
      {delta && (
        <div className={cn("mt-1 flex min-w-0 items-start gap-1 text-xs leading-snug", sentimentText[sentiment])}>
          <TrendIcon className="mt-px size-3.5 shrink-0" aria-hidden />
          <span className="min-w-0 break-words">{delta}</span>
        </div>
      )}
      {href && (
        <ArrowRight
          className="absolute right-3 bottom-3 size-3.5 -translate-x-1 text-muted-foreground opacity-0 transition-all duration-150 group-hover/metric:translate-x-0 group-hover/metric:opacity-100"
          aria-hidden
        />
      )}
    </>
  );

  const classes = cn(
    "group/metric @container relative block min-w-0 overflow-hidden rounded-xl px-4 py-3.5 font-num transition-[transform,box-shadow] duration-200 ease-out",
    variant === "glass" ? "glass" : "surface",
    // A faint wash of the area colour from the icon corner
    area && "bg-[radial-gradient(14rem_7rem_at_100%_0%,color-mix(in_oklab,var(--area)_11%,transparent),transparent_70%)]",
    href && "hover:-translate-y-0.5 hover:lift active:translate-y-0 active:scale-[0.99] focus-visible:ring-3 focus-visible:ring-ring/40 outline-none",
    className,
  );

  return href ? (
    <Link href={href} data-area={area} className={classes} aria-label={`${label}: ${value}. ${delta ?? ""}`}>
      {body}
    </Link>
  ) : (
    <div data-area={area} className={classes}>{body}</div>
  );
};
