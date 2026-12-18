import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Playful, 3D-looking objects drawn in SVG (soft studio lighting: highlight top-left,
 * shade bottom-right, contact shadow). Purely decorative, so every shape is aria-hidden.
 */

export type ShapeTone =
  | "blue"
  | "sapphire"
  | "mint"
  | "peach"
  | "gold"
  | "lilac"
  | "pink"
  | "cream";

/** [highlight, base, shade] per tone */
export const TONES: Record<ShapeTone, [string, string, string]> = {
  blue: ["#a9d0fb", "#3d82d6", "#1c4f91"],
  sapphire: ["#6f9ad0", "#1f4f84", "#0c2a4a"],
  mint: ["#b3f0d4", "#36b887", "#137456"],
  peach: ["#ffd3b8", "#f2864f", "#b9501f"],
  gold: ["#f8e6b8", "#d9b263", "#8f6a28"],
  lilac: ["#ddd4ff", "#8b78ee", "#4d3cb2"],
  pink: ["#ffd0e6", "#f07bb2", "#b03d78"],
  cream: ["#ffffff", "#efeae0", "#c8bfae"],
};

type Base = { size?: number; tone?: ShapeTone; className?: string; style?: React.CSSProperties };

export const Svg = ({
  w,
  h,
  className,
  style,
  children,
}: {
  w: number;
  h: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) => (
  <svg
    viewBox={`0 0 ${w} ${h}`}
    width={w}
    height={h}
    aria-hidden
    focusable="false"
    className={cn("pointer-events-none select-none overflow-visible", className)}
    style={style}
  >
    {children}
  </svg>
);

/** Soft contact shadow under an object */
export const Shadow = ({ w = 120, className, style }: { w?: number; className?: string; style?: React.CSSProperties }) => {
  const id = useId();
  return (
    <Svg w={w} h={w * 0.22} className={className} style={style}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#2a2418" stopOpacity="0.28" />
          <stop offset="1" stopColor="#2a2418" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={w / 2} cy={w * 0.11} rx={w / 2} ry={w * 0.11} fill={`url(#${id})`} />
    </Svg>
  );
};

/** Glossy sphere */
export const Ball = ({ size = 64, tone = "blue", className, style }: Base) => {
  const id = useId();
  const [hi, base, shade] = TONES[tone];
  return (
    <Svg w={size} h={size} className={className} style={style}>
      <defs>
        <radialGradient id={id} cx="0.34" cy="0.3" r="0.78">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.45" stopColor={base} />
          <stop offset="1" stopColor={shade} />
        </radialGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
      <ellipse cx={size * 0.36} cy={size * 0.28} rx={size * 0.13} ry={size * 0.08} fill="#fff" opacity="0.55" transform={`rotate(-30 ${size * 0.36} ${size * 0.28})`} />
    </Svg>
  );
};

/** Isometric rounded cube */
export const Cube = ({ size = 90, tone = "blue", className, style }: Base) => {
  const id = useId();
  const [hi, base, shade] = TONES[tone];
  const s = size;
  const top = `M${s * 0.5} ${s * 0.04} L${s * 0.95} ${s * 0.28} L${s * 0.5} ${s * 0.52} L${s * 0.05} ${s * 0.28} Z`;
  const left = `M${s * 0.05} ${s * 0.28} L${s * 0.5} ${s * 0.52} L${s * 0.5} ${s * 0.98} L${s * 0.05} ${s * 0.74} Z`;
  const right = `M${s * 0.95} ${s * 0.28} L${s * 0.5} ${s * 0.52} L${s * 0.5} ${s * 0.98} L${s * 0.95} ${s * 0.74} Z`;
  return (
    <Svg w={s} h={s} className={className} style={style}>
      <defs>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={hi} />
          <stop offset="1" stopColor={base} />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={base} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
      </defs>
      <g strokeLinejoin="round" strokeWidth={s * 0.07}>
        <path d={left} fill={`url(#${id}l)`} stroke={`url(#${id}l)`} />
        <path d={right} fill={shade} stroke={shade} />
        <path d={top} fill={`url(#${id}t)`} stroke={`url(#${id}t)`} />
      </g>
    </Svg>
  );
};

/** Donut / ring, slightly tilted */
export const Ring = ({ size = 110, tone = "blue", className, style }: Base) => {
  const id = useId();
  const [hi, base, shade] = TONES[tone];
  const r = size * 0.34;
  return (
    <Svg w={size} h={size} className={className} style={style}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.5" stopColor={base} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={size * 0.22} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth={size * 0.035} strokeDasharray={`${r * 1.2} ${r * 10}`} transform={`rotate(200 ${size / 2} ${size / 2})`} strokeLinecap="round" />
    </Svg>
  );
};

/** Capsule / tube */
export const Pill = ({
  length = 160,
  thickness = 44,
  tone = "cream",
  className,
  style,
}: { length?: number; thickness?: number } & Omit<Base, "size">) => {
  const id = useId();
  const [hi, base, shade] = TONES[tone];
  return (
    <Svg w={length} h={thickness} className={className} style={style}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.55" stopColor={base} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
      </defs>
      <rect width={length} height={thickness} rx={thickness / 2} fill={`url(#${id})`} />
      <rect x={thickness * 0.4} y={thickness * 0.16} width={length - thickness * 0.8} height={thickness * 0.14} rx={thickness * 0.07} fill="#fff" opacity="0.5" />
    </Svg>
  );
};

/** Rainbow arch (stacked bands) */
export const Arch = ({ size = 160, tones = ["lilac", "peach", "gold"] as ShapeTone[], className, style }: { size?: number; tones?: ShapeTone[]; className?: string; style?: React.CSSProperties }) => {
  const id = useId();
  const band = size * 0.13;
  return (
    <Svg w={size} h={size * 0.56} className={className} style={style}>
      <defs>
        {tones.map((t, i) => (
          <linearGradient key={t + i} id={`${id}${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={TONES[t][0]} />
            <stop offset="1" stopColor={TONES[t][2]} />
          </linearGradient>
        ))}
      </defs>
      {tones.map((t, i) => {
        const r = size / 2 - band / 2 - i * band;
        return (
          <path
            key={t + i}
            d={`M${size / 2 - r} ${size * 0.56} A${r} ${r} 0 0 1 ${size / 2 + r} ${size * 0.56}`}
            fill="none"
            stroke={`url(#${id}${i})`}
            strokeWidth={band}
          />
        );
      })}
    </Svg>
  );
};

/** Four-point sparkle: reserved for AI moments (gold) */
export const Sparkle = ({ size = 56, tone = "gold", className, style }: Base) => {
  const id = useId();
  const [hi, base, shade] = TONES[tone];
  const c = size / 2;
  const k = size * 0.12;
  return (
    <Svg w={size} h={size} className={className} style={style}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.5" stopColor={base} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
      </defs>
      <path
        d={`M${c} 0 C${c + k * 0.4} ${c - k} ${c + k} ${c - k * 0.4} ${size} ${c} C${c + k} ${c + k * 0.4} ${c + k * 0.4} ${c + k} ${c} ${size} C${c - k * 0.4} ${c + k} ${c - k} ${c + k * 0.4} 0 ${c} C${c - k} ${c - k * 0.4} ${c - k * 0.4} ${c - k} ${c} 0 Z`}
        fill={`url(#${id})`}
      />
    </Svg>
  );
};

/** Stack of rounded document sheets */
export const Sheets = ({ size = 150, className, style }: { size?: number; className?: string; style?: React.CSSProperties }) => {
  const id = useId();
  const w = size;
  const h = size * 1.1;
  return (
    <Svg w={w} h={h} className={className} style={style}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ece7dc" />
        </linearGradient>
      </defs>
      {[2, 1, 0].map((i) => (
        <g key={i} transform={`translate(${i * w * 0.07} ${i * -h * 0.05}) rotate(${-6 + i * 5} ${w / 2} ${h / 2})`}>
          <rect x={w * 0.12} y={h * 0.12} width={w * 0.66} height={h * 0.78} rx={w * 0.07} fill={`url(#${id})`} stroke="#d9d2c4" strokeWidth="1.5" />
          {i === 0 &&
            [0.3, 0.42, 0.54, 0.66].map((y, j) => (
              <rect key={y} x={w * 0.2} y={h * y} width={w * (j === 0 ? 0.32 : 0.5)} height={h * 0.035} rx={h * 0.017} fill={j === 0 ? "#f2864f" : "#d8d1c3"} />
            ))}
        </g>
      ))}
    </Svg>
  );
};

/** Soft rolling hills for the hero backdrop */
export const Hills = ({ className }: { className?: string }) => {
  const id = useId();
  return (
    <svg viewBox="0 0 1440 420" preserveAspectRatio="none" aria-hidden focusable="false" className={className}>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe6dc" />
          <stop offset="1" stopColor="#eaf5f0" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d8e7f7" />
          <stop offset="1" stopColor="#f4f8fd" />
        </linearGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.75" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      <path d="M0 210 C 220 120 420 140 620 200 S 1040 280 1440 150 L1440 420 L0 420 Z" fill={`url(#${id}b)`} />
      <path d="M0 290 C 260 200 520 230 760 280 S 1200 330 1440 250 L1440 420 L0 420 Z" fill={`url(#${id}a)`} />
      <rect width="1440" height="420" fill={`url(#${id}c)`} />
    </svg>
  );
};
