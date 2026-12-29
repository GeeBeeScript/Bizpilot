import { cn } from "@/lib/utils";
import { AreaEyebrow, AreaScene } from "./AreaArt";

type PageHeaderProps = {
  title: React.ReactNode;
  /** e.g. a count badge next to the title */
  titleAddon?: React.ReactNode;
  description?: React.ReactNode;
  /** Primary action goes last */
  actions?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
  /** hero (default): colour-blocked panel in the current area's tint with a clay scene on lg+.
   *  plain: the compact text header (dense tool pages). */
  variant?: "hero" | "plain";
  /** Pill above the title; defaults to the page's nav group (e.g. "Work") */
  eyebrow?: React.ReactNode;
  /** Hide the decorative background scene */
  scene?: boolean;
};

/**
 * Page header. The hero variant follows the marketing site's colour-blocked panels: the panel takes
 * the area tint from <main data-area>, so Projects is blue, Clients purple, Documents red and so on,
 * while titles, text and primary buttons stay in the brand palette.
 */
export const PageHeader = ({
  title,
  titleAddon,
  description,
  actions,
  className,
  children,
  variant = "hero",
  eyebrow,
  scene = true,
}: PageHeaderProps) => {
  if (variant === "plain")
    return (
      <div className={cn("flex flex-col gap-4 md:flex-row md:items-end md:justify-between", className)}>
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-xl font-semibold tracking-tight text-heading md:text-[1.4rem]">{title}</h1>
            {titleAddon}
          </div>
          {description && <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>}
          {children}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    );

  return (
    // Phones: tighter panel, no eyebrow, two-line description, so content starts higher up
    <section className={cn("mg-hero relative isolate overflow-hidden rounded-2xl px-4 py-4 sm:px-6 sm:py-5 md:py-6", className)}>
      {/* The clay scene sits in the background on the right; actions keep the far-right spot above it */}
      {scene && <AreaScene />}
      <div className="relative z-10 flex flex-col gap-3 sm:gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 space-y-1.5 sm:space-y-2">
          <div className="max-sm:hidden">
            <AreaEyebrow label={eyebrow} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-[1.45rem] leading-tight font-semibold tracking-tight text-heading md:text-[1.7rem]">
              {title}
            </h1>
            {titleAddon}
          </div>
          {description && (
            <p className="max-w-2xl text-[0.8rem] text-muted-foreground max-sm:line-clamp-2 sm:text-sm">{description}</p>
          )}
          {children}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </section>
  );
};

export const CountBadge = ({ children }: { children: React.ReactNode }) => (
  <span className="tabular rounded-full bg-card/80 px-2 py-0.5 text-xs font-medium text-area-ink shadow-[0_0_0_1px_var(--area-line)]">
    {children}
  </span>
);

/** Standard page padding inside the scrolling content region */
export const PageContainer = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn("mx-auto w-full max-w-[1680px] px-4 py-5 md:px-7 md:py-7", className)}>{children}</div>
);
