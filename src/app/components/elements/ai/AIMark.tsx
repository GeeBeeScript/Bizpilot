import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";

/** Round glasses with a small spark above them, drawn in currentColor (gold) */
const AIGlasses = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden
  >
    {/* spark */}
    <path d="M12 1l1.1 2.9L16 5l-2.9 1.1L12 9l-1.1-2.9L8 5l2.9-1.1z" fill="currentColor" stroke="none" />
    {/* lenses, bridge, temples */}
    {/* crisp top corners, softer bottom corners */}
    <path d="M3 10.5h7a1 1 0 0 1 1 1V15.5a2.5 2.5 0 0 1-2.5 2.5h-4A2.5 2.5 0 0 1 2 15.5v-4a1 1 0 0 1 1-1z" />
    <path d="M14 10.5h7a1 1 0 0 1 1 1V15.5a2.5 2.5 0 0 1-2.5 2.5h-4A2.5 2.5 0 0 1 13 15.5v-4a1 1 0 0 1 1-1z" />
    {/* bridge, arms */}
    <path d="M11 12.2q1-.7 2 0" />
    <path d="M2 11.5l-1-1.25M22 11.5l1-1.25" />
  </svg>
);

/** Managely AI mark — the bespectacled assistant on the logo gradient. `pulsing` while AI is working. */
export const AIMark = ({
  className,
  size = "sm",
  pulsing,
}: {
  className?: string;
  size?: "xs" | "sm" | "md";
  pulsing?: boolean;
}) => (
  <span
    className={cn(
      "relative grid shrink-0 place-items-center rounded-full bg-linear-to-br from-primary-blue to-deep-sapphire text-primary-gold shadow-[0_0_0_1px_rgb(201_164_92/0.25)]",
      size === "xs" && "size-5 [&_svg]:size-3.5",
      size === "sm" && "size-6 [&_svg]:size-4",
      size === "md" && "size-8 [&_svg]:size-5",
      className,
    )}
    role="img"
    aria-label="Managely AI"
  >
    {pulsing && <span className="absolute inset-0 animate-ping rounded-full bg-primary-gold/25 [animation-duration:2s]" aria-hidden />}
    <AIGlasses className={cn(pulsing && "animate-ai-pulse")} />
  </span>
);

/** "AI-generated" label so generated text is never confused with record content */
export const AIGeneratedLabel = ({ className, children = "AI-generated" }: { className?: string; children?: React.ReactNode }) => (
  <span className={cn("inline-flex items-center gap-1 text-[0.7rem] font-medium text-ai", className)}>
    <Sparkles className="size-3" aria-hidden /> {children}
  </span>
);
