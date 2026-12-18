"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/* ============================================================
   BizPilot AI companion: a small, warm gold orb with a face.
   It breathes, blinks, glances at what it is working on (or at
   the cursor), and has a sparkle orbiting it. Our own design:
   no third-party marks or characters.
   ============================================================ */

type Look = { x: number; y: number };

export const CompanionOrb = ({
  size = 120,
  thinking = false,
  track = false,
  look,
  className,
  style,
}: {
  size?: number;
  thinking?: boolean;
  /** follow the pointer with its eyes */
  track?: boolean;
  /** -1..1 on each axis; overrides tracking */
  look?: Look;
  className?: string;
  style?: React.CSSProperties;
}) => {
  const id = useId();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [eye, setEye] = useState<Look>({ x: 0, y: 0 });

  useEffect(() => {
    if (!track || reduce) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const m = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, m / 360);
        setEye({ x: (dx / m) * k, y: (dy / m) * k });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [track, reduce]);

  const g = look ?? (thinking ? { x: -0.45, y: -0.65 } : eye);
  const s = size;
  const c = s / 2;
  const R = s * 0.34;
  const ex = g.x * R * 0.22;
  const ey = g.y * R * 0.18;
  const rx = R * 1.42;
  const ry = R * 0.4;
  const orbit = `M${c - rx} ${c} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0`;
  const sparkle = (cx: number, cy: number, r: number) =>
    `M${cx} ${cy - r} Q${cx + r * 0.18} ${cy - r * 0.18} ${cx + r} ${cy} Q${cx + r * 0.18} ${cy + r * 0.18} ${cx} ${cy + r} Q${cx - r * 0.18} ${cy + r * 0.18} ${cx - r} ${cy} Q${cx - r * 0.18} ${cy - r * 0.18} ${cx} ${cy - r} Z`;

  return (
    <span
      ref={ref}
      className={cn("mk-orb inline-block", className)}
      data-thinking={thinking || undefined}
      style={style}
      aria-hidden
    >
      <svg viewBox={`0 0 ${s} ${s}`} width={s} height={s} className="overflow-visible">
        <defs>
          <radialGradient id={`${id}halo`}>
            <stop offset="0.45" stopColor="#f3d68f" stopOpacity="0.55" />
            <stop offset="1" stopColor="#f3d68f" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}body`} cx="0.36" cy="0.3" r="0.82">
            <stop offset="0" stopColor="#fff7df" />
            <stop offset="0.34" stopColor="#efcc80" />
            <stop offset="0.74" stopColor="#c99a45" />
            <stop offset="1" stopColor="#8a6424" />
          </radialGradient>
          <radialGradient id={`${id}rim`} cx="0.78" cy="0.86" r="0.55">
            <stop offset="0" stopColor="#9fc6ff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#9fc6ff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle className="mk-orb-halo" cx={c} cy={c} r={R * 1.55} fill={`url(#${id}halo)`} />
        <g transform={`rotate(-16 ${c} ${c})`}>
          <path d={orbit} fill="none" stroke="#c99a45" strokeOpacity="0.38" strokeWidth={s * 0.008} strokeDasharray={`${s * 0.02} ${s * 0.025}`} />
        </g>

        <circle cx={c} cy={c} r={R} fill={`url(#${id}body)`} />
        <circle cx={c} cy={c} r={R} fill={`url(#${id}rim)`} />
        <ellipse cx={c - R * 0.4} cy={c - R * 0.48} rx={R * 0.24} ry={R * 0.12} fill="#fff" opacity="0.75" transform={`rotate(-32 ${c - R * 0.4} ${c - R * 0.48})`} />

        <g className="mk-orb-face" style={{ transform: `translate(${ex}px, ${ey}px)` }}>
          <ellipse cx={c - R * 0.36} cy={c + R * 0.2} rx={R * 0.13} ry={R * 0.08} fill="#f2864f" opacity="0.28" />
          <ellipse cx={c + R * 0.36} cy={c + R * 0.2} rx={R * 0.13} ry={R * 0.08} fill="#f2864f" opacity="0.28" />
          <g className="mk-orb-eyes">
            <rect x={c - R * 0.3 - R * 0.08} y={c - R * 0.2} width={R * 0.16} height={R * 0.3} rx={R * 0.08} fill="#3b2a0c" />
            <rect x={c + R * 0.3 - R * 0.08} y={c - R * 0.2} width={R * 0.16} height={R * 0.3} rx={R * 0.08} fill="#3b2a0c" />
            <circle cx={c - R * 0.27} cy={c - R * 0.12} r={R * 0.035} fill="#fff" />
            <circle cx={c + R * 0.33} cy={c - R * 0.12} r={R * 0.035} fill="#fff" />
          </g>
          <path
            d={thinking ? `M${c - R * 0.08} ${c + R * 0.3} H${c + R * 0.08}` : `M${c - R * 0.13} ${c + R * 0.26} Q${c} ${c + R * 0.38} ${c + R * 0.13} ${c + R * 0.26}`}
            fill="none"
            stroke="#3b2a0c"
            strokeWidth={R * 0.06}
            strokeLinecap="round"
          />
        </g>

        <path className="mk-twinkle" d={sparkle(c + R * 0.95, c - R * 0.95, R * 0.2)} fill="#e9c66f" />
        {/* Always rendered (server and client agree); hidden by CSS for reduced motion */}
        <path className="mk-orb-spark" d={sparkle(0, 0, R * 0.12)} fill="#f7dd9a" transform={`rotate(-16 ${c} ${c})`}>
          <animateMotion dur={thinking ? "2.2s" : "6s"} repeatCount="indefinite" path={orbit} />
        </path>
      </svg>
    </span>
  );
};

/* ---------- Loaders ---------- */

const star = (n: number, s: number, inner: number) => {
  const c = s / 2;
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? c * inner : c;
    const a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(c + r * Math.cos(a)).toFixed(2)},${(c + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
};

/** Gold sparkle that flips in 3D and morphs between a 4- and 8-point star */
export const SparkLoader = ({ size = 16, className }: { size?: number; className?: string }) => (
  <span className={cn("mk-spark", className)} style={{ ["--s" as string]: `${size}px` }} aria-hidden>
    <svg viewBox="0 0 20 20" className="a">
      <polygon points={star(4, 20, 0.28)} fill="#d4a94f" strokeLinejoin="round" stroke="#d4a94f" strokeWidth="1.2" />
    </svg>
    <svg viewBox="0 0 20 20" className="b">
      <polygon points={star(8, 20, 0.5)} fill="#e7c06a" strokeLinejoin="round" stroke="#e7c06a" strokeWidth="1" />
    </svg>
  </span>
);

/** Three little planets orbiting a gold core, with fake depth */
export const OrbitLoader = ({ size = 28, className }: { size?: number; className?: string }) => (
  <span className={cn("mk-orbit", className)} style={{ ["--s" as string]: `${size}px` }} aria-hidden>
    <i />
    <i />
    <i />
  </span>
);

/** Shimmering status line that cycles through what the AI is doing */
export const ThinkingText = ({ phrases, className }: { phrases: string[]; className?: string }) => {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce || phrases.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % phrases.length), 1300);
    return () => clearInterval(t);
  }, [phrases.length, reduce]);
  return <span className={cn("mk-shimmer", className)}>{phrases[i]}</span>;
};

/* ---------- Companion tip: orb + bubble that "thinks" before it speaks ---------- */

export const CompanionTip = ({
  text,
  thinking = ["Looking at this…"],
  size = 46,
  className,
  style,
  delay = 400,
}: {
  text: string;
  thinking?: string[];
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
}) => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"idle" | "thinking" | "done">("idle");

  // Reduced motion: same sequence, zero delays (keeps server and client markup identical)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let t1: ReturnType<typeof setTimeout> | undefined;
    let t2: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        t1 = setTimeout(() => setPhase("thinking"), reduce ? 0 : delay);
        t2 = setTimeout(() => setPhase("done"), reduce ? 0 : delay + 1700);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [reduce, delay]);

  const shown = phase;

  return (
    <div ref={ref} className={cn("flex items-end gap-2", className)} style={style}>
      <CompanionOrb size={size} thinking={shown === "thinking"} className="mk-bob shrink-0" />
      <div
        className={cn(
          "mk-tip mb-2 max-w-[250px] rounded-2xl rounded-bl-md px-3.5 py-2.5 text-[12.5px] leading-snug",
          shown === "idle" && "opacity-0",
        )}
      >
        {shown === "done" ? (
          <span className="flex gap-1.5 text-(--mk-text-1)">
            <Check className="mt-0.5 size-3.5 shrink-0 text-[#16866a]" aria-hidden />
            {text}
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <SparkLoader size={14} />
            <ThinkingText phrases={thinking} />
          </span>
        )}
      </div>
    </div>
  );
};
