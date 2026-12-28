import LogoMark from "./LogoMark";

/** Managely symbol at a given pixel size (kept for existing imports). */
const LogoIcon = ({ size = 36, className }: { size?: number; className?: string }) => (
  <LogoMark size={size} className={className} />
);

export default LogoIcon;
