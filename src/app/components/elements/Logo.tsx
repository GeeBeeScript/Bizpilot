import { cn } from "@/lib/utils";
import LogoMark from "./LogoMark";
import LogoText from "./LogoText";

/** Brand sizes: symbol px, name px, gap px */
const SIZES = {
  app: { mark: 36, text: 22, gap: 8 }, // app header / sidebar
  auth: { mark: 56, text: 30, gap: 10 }, // sign-in pages and client portal
  hero: { mark: 96, text: 42, gap: 14 }, // marketing hero
} as const;

export type LogoSize = keyof typeof SIZES;

/** Managely logo: symbol + name. `tone` "auto" follows the light/dark theme. */
const Logo = ({
  size = "app",
  tone = "auto",
  className,
}: {
  size?: LogoSize;
  tone?: "auto" | "light" | "dark";
  className?: string;
}) => {
  const s = SIZES[size];
  return (
    <span className={cn("inline-flex items-center", className)} style={{ gap: s.gap }}>
      <LogoMark tone={tone} size={s.mark} />
      <LogoText tone={tone} style={{ fontSize: s.text }} />
    </span>
  );
};

export default Logo;
