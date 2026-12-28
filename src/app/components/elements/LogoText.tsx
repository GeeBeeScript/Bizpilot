import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * "Managely" name: Poppins SemiBold, -0.04em, one solid colour (gradients and gold belong to the symbol only).
 * Deep sapphire on light backgrounds, soft white on dark ones.
 */
const LogoText = ({
  tone = "auto",
  className,
  style,
}: {
  tone?: "auto" | "light" | "dark";
  className?: string;
  style?: CSSProperties;
}) => (
  <span
    className={cn(
      "font-heading font-semibold leading-none tracking-[-0.04em] whitespace-nowrap",
      tone === "auto" && "text-[#123A63] dark:text-[#F7FAFD]",
      tone === "light" && "text-[#123A63]",
      tone === "dark" && "text-[#F7FAFD]",
      className,
    )}
    style={style}
  >
    Managely
  </span>
);

export default LogoText;
