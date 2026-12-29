"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

/** First number in a formatted string: "$12,340" → 12340, "4.2k" → 4.2, "38%" → 38 */
const NUM = /\d[\d,]*(?:\.\d+)?/;

/**
 * Counts a figure up from zero to its value the first time it scrolls into view, keeping the
 * string's own formatting ("$", "%", "k", "days", thousands commas, decimal places). Text with
 * no number (e.g. a client name) renders as-is. Screen readers get the final value only.
 */
export const CountUp = ({ value, duration = 0.8 }: { value: string; duration?: number }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const match = value.match(NUM);

  const raw = match?.[0] ?? "";
  const target = Number(raw.replace(/,/g, ""));
  const decimals = raw.split(".")[1]?.length ?? 0;
  const grouped = raw.includes(",");
  const before = match ? value.slice(0, match.index) : value;
  const after = match ? value.slice((match.index ?? 0) + raw.length) : "";

  const format = (n: number) =>
    before +
    n.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: grouped,
    }) +
    after;

  useEffect(() => {
    const el = ref.current;
    if (!el || !match || !inView) return;
    if (reduce || !Number.isFinite(target)) {
      el.textContent = value;
      return;
    }
    const controls = animate(0, target, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (n) => (el.textContent = format(n)),
      onComplete: () => (el.textContent = value),
    });
    return () => controls.stop();
    // format/match derive from value
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value, target, duration]);

  if (!match) return <>{value}</>;
  return (
    <>
      <span ref={ref} aria-hidden>
        {format(0)}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
};
