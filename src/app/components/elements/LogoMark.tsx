"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/** Managely symbol paths (shared by every variant; see public/brand/*.svg) */
const BODY =
  "M105.5 69.32L103.89 57.88A12 12 0 0 0 99.26 49.99A19 19 0 1 1 125.97 46.24A12 12 0 0 0 123.7 55.09L125.51 68.01A18 18 0 0 0 154.42 79.69L161.54 74.13A10 10 0 0 0 165.37 66.67A27 27 0 1 1 186.94 94.27A10 10 0 0 0 178.77 96.19L169.57 103.39A14 14 0 0 0 174.33 127.88L198.81 134.9A12 12 0 0 0 207.11 134.27A15 15 0 1 1 200.84 156.17A12 12 0 0 0 194.12 151.24L169.27 144.11A14 14 0 0 0 152.43 162.81L157.32 174.91A12 12 0 0 0 163.78 181.47A22 22 0 1 1 134.98 193.11A12 12 0 0 0 135.07 183.9L130.82 173.4A18 18 0 0 0 99.57 169.56L86.79 187.16A12 12 0 0 0 84.6 195.8A17 17 0 1 1 64.68 181.33A12 12 0 0 0 72.22 176.58L83.28 161.36A24 24 0 0 0 68.85 123.78L60.47 122A11 11 0 0 0 51.69 123.88A25 25 0 1 1 58.62 91.28A11 11 0 0 0 65.87 96.57L74.34 98.37A26 26 0 0 0 105.5 69.32Z";
const FLOW =
  "M123 122L110.75 34.86M123 122L192.34 67.82M123 122L213.36 147.91M123 122L155.22 201.74M123 122L67.75 198.05M123 122L36.92 103.7";
const DOTS: [number, number, number][] = [
  [110.75, 34.86, 7],
  [192.34, 67.82, 10],
  [213.36, 147.91, 5.5],
  [155.22, 201.74, 8],
  [67.75, 198.05, 6],
  [36.92, 103.7, 9],
];
const STOPS = {
  light: ["#3F8AD9", "#2563A8", "#123A63"],
  dark: ["#6BAEF2", "#3A80CF", "#235C9F"],
} as const;

type Tone = "light" | "dark";

const Mark = ({ tone, size, className }: { tone: Tone; size: number; className?: string }) => {
  const id = useId().replace(/:/g, "");
  const [a, b, c] = STOPS[tone];
  return (
    <svg viewBox="0 0 240 240" width={size} height={size} aria-hidden className={cn("shrink-0", className)}>
      <defs>
        <linearGradient id={`${id}b`} gradientUnits="userSpaceOnUse" x1="40" y1="25" x2="190" y2="215">
          <stop offset="0" stopColor={a} />
          <stop offset=".5" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
        <radialGradient id={`${id}f`} gradientUnits="userSpaceOnUse" cx="123" cy="122" r="100">
          <stop offset=".25" stopColor="#F4F9FF" />
          <stop offset="1" stopColor="#86BAEE" />
        </radialGradient>
      </defs>
      <path fill={`url(#${id}b)`} d={BODY} />
      <path fill="none" stroke={`url(#${id}f)`} strokeWidth="5" d={FLOW} />
      <g fill={`url(#${id}f)`}>
        {DOTS.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
      <circle cx="123" cy="122" r="35" fill="#FFFFFF" fillOpacity=".22" />
      <circle cx="123" cy="122" r="23" fill="#FFF9EA" stroke="#E3C27C" strokeWidth="4" />
    </svg>
  );
};

/**
 * Managely symbol. `auto` follows the app's light/dark theme (`.dark` class);
 * use `light` / `dark` where the background is fixed (e.g. marketing bands).
 */
const LogoMark = ({
  tone = "auto",
  size = 36,
  className,
}: {
  tone?: Tone | "auto";
  size?: number;
  className?: string;
}) =>
  tone === "auto" ? (
    <>
      <Mark tone="light" size={size} className={cn("dark:hidden", className)} />
      <Mark tone="dark" size={size} className={cn("hidden dark:block", className)} />
    </>
  ) : (
    <Mark tone={tone} size={size} className={className} />
  );

export default LogoMark;
