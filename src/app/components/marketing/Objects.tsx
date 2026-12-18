import { useId } from "react";
import { Svg, TONES, type ShapeTone } from "./Shapes";

/**
 * Clay-style work objects (contract, task, board, calendar, gear, trigger, email, folder, client).
 * Each is drawn twice: a darker "side" layer offset downwards, then the lit top face. That
 * extrusion is what gives the soft, chunky 3D look. All decorative (aria-hidden via Svg).
 */

type P = { size?: number; className?: string; style?: React.CSSProperties };
type TP = P & { tone?: ShapeTone };

const PAPER: [string, string, string] = ["#ffffff", "#f2ede3", "#cfc6b4"];

const LinGrad = ({ id, from, to, x2 = 1, y2 = 1 }: { id: string; from: string; to: string; x2?: number; y2?: number }) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
    <stop offset="0" stopColor={from} />
    <stop offset="1" stopColor={to} />
  </linearGradient>
);

/** Contract page: folded corner, clauses, blue signature and a gold seal */
export const ContractDoc = ({ size = 140, className, style }: P) => {
  const id = useId();
  const W = size;
  const H = size * 1.28;
  const d = size * 0.05;
  const c = W * 0.22;
  const r = W * 0.06;
  const page = `M${r} 0 H${W - c} L${W} ${c} V${H - r} Q${W} ${H} ${W - r} ${H} H${r} Q0 ${H} 0 ${H - r} V${r} Q0 0 ${r} 0 Z`;
  const [gh, gb, gs] = TONES.gold;
  const sx = W * 0.74;
  const sy = H * 0.8;
  const sr = W * 0.13;
  return (
    <Svg w={W + d} h={H + d * 1.6} className={className} style={style}>
      <defs>
        <LinGrad id={`${id}p`} from={PAPER[0]} to={PAPER[1]} />
        <radialGradient id={`${id}s`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={gh} />
          <stop offset="0.55" stopColor={gb} />
          <stop offset="1" stopColor={gs} />
        </radialGradient>
      </defs>
      <path d={page} fill={PAPER[2]} transform={`translate(${d * 0.6} ${d})`} />
      <path d={page} fill={`url(#${id}p)`} />
      <path d={`M${W - c} 0 V${c - r * 0.4} Q${W - c} ${c} ${W - c + r * 0.4} ${c} H${W} Z`} fill="#e4dccd" />
      <rect x={W * 0.12} y={H * 0.12} width={W * 0.42} height={H * 0.05} rx={H * 0.025} fill="#172333" opacity="0.82" />
      {[0.25, 0.33, 0.41, 0.49, 0.57].map((y, i) => (
        <rect key={y} x={W * 0.12} y={H * y} width={W * (i % 2 ? 0.58 : 0.72)} height={H * 0.026} rx={H * 0.013} fill="#cfd5de" />
      ))}
      <path
        d={`M${W * 0.12} ${H * 0.8} c ${W * 0.05} ${-H * 0.09} ${W * 0.09} ${-H * 0.07} ${W * 0.07} ${-H * 0.01} s ${W * 0.02} ${H * 0.04} ${W * 0.08} ${-H * 0.05} s ${W * 0.04} ${H * 0.02} ${W * 0.1} ${-H * 0.01}`}
        fill="none"
        stroke="#2563a8"
        strokeWidth={W * 0.022}
        strokeLinecap="round"
      />
      <rect x={W * 0.12} y={H * 0.85} width={W * 0.36} height={H * 0.012} rx={H * 0.006} fill="#b7bfcb" />
      <path d={`M${sx - sr * 0.5} ${sy + sr * 0.6} L${sx - sr * 0.75} ${sy + sr * 1.65} L${sx - sr * 0.3} ${sy + sr * 1.35} L${sx - sr * 0.05} ${sy + sr * 1.75} L${sx + sr * 0.1} ${sy + sr * 0.6} Z`} fill={gs} />
      <path d={`M${sx + sr * 0.5} ${sy + sr * 0.6} L${sx + sr * 0.75} ${sy + sr * 1.65} L${sx + sr * 0.3} ${sy + sr * 1.35} L${sx + sr * 0.05} ${sy + sr * 1.75} L${sx - sr * 0.1} ${sy + sr * 0.6} Z`} fill={gb} />
      <circle cx={sx} cy={sy} r={sr * 1.12} fill="none" stroke={gb} strokeWidth={sr * 0.28} strokeDasharray={`${sr * 0.22} ${sr * 0.16}`} />
      <circle cx={sx} cy={sy} r={sr} fill={`url(#${id}s)`} />
      <path d={`M${sx - sr * 0.4} ${sy} l${sr * 0.28} ${sr * 0.3} l${sr * 0.55} ${-sr * 0.6}`} fill="none" stroke="#fff" strokeWidth={sr * 0.2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

/** Task tile: chunky card with a check and two text bars */
export const TaskTile = ({ size = 110, tone = "blue", done = true, className, style }: TP & { done?: boolean }) => {
  const id = useId();
  const W = size;
  const H = size * 0.58;
  const d = size * 0.08;
  const [hi, base, shade] = TONES[tone];
  return (
    <Svg w={W} h={H + d} className={className} style={style}>
      <defs>
        <LinGrad id={`${id}t`} from={PAPER[0]} to={PAPER[1]} x2={0} />
        <radialGradient id={`${id}c`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={hi} />
          <stop offset="1" stopColor={base} />
        </radialGradient>
      </defs>
      <rect y={d} width={W} height={H} rx={W * 0.14} fill={PAPER[2]} />
      <rect width={W} height={H} rx={W * 0.14} fill={`url(#${id}t)`} />
      <circle cx={W * 0.2} cy={H * 0.5} r={W * 0.1} fill={done ? `url(#${id}c)` : "#fff"} stroke={done ? shade : "#c3cad6"} strokeWidth={W * 0.015} />
      {done && <path d={`M${W * 0.155} ${H * 0.5} l${W * 0.035} ${W * 0.035} l${W * 0.065} ${-W * 0.07}`} fill="none" stroke="#fff" strokeWidth={W * 0.028} strokeLinecap="round" strokeLinejoin="round" />}
      <rect x={W * 0.38} y={H * 0.3} width={W * 0.46} height={H * 0.13} rx={H * 0.065} fill="#7d899b" />
      <rect x={W * 0.38} y={H * 0.56} width={W * 0.3} height={H * 0.11} rx={H * 0.055} fill="#d3d9e2" />
    </Svg>
  );
};

/** Project board: slab with three columns of coloured cards */
export const Board = ({ size = 200, className, style }: P) => {
  const id = useId();
  const W = size;
  const H = size * 0.66;
  const d = size * 0.05;
  const cols: ShapeTone[] = ["blue", "peach", "mint"];
  return (
    <Svg w={W} h={H + d} className={className} style={style}>
      <defs>
        <LinGrad id={`${id}t`} from={PAPER[0]} to={PAPER[1]} x2={0} />
      </defs>
      <rect y={d} width={W} height={H} rx={W * 0.07} fill={PAPER[2]} />
      <rect width={W} height={H} rx={W * 0.07} fill={`url(#${id}t)`} />
      {cols.map((t, i) => {
        const x = W * 0.055 + i * W * 0.31;
        return (
          <g key={t}>
            <rect x={x} y={H * 0.1} width={W * 0.27} height={H * 0.8} rx={W * 0.03} fill="#eef1f5" />
            {[0, 1, 2].slice(0, 3 - (i === 2 ? 1 : 0)).map((k) => (
              <g key={k}>
                <rect x={x + W * 0.02} y={H * (0.16 + k * 0.24) + W * 0.008} width={W * 0.23} height={H * 0.19} rx={W * 0.02} fill={TONES[t][2]} opacity="0.35" />
                <rect x={x + W * 0.02} y={H * (0.16 + k * 0.24)} width={W * 0.23} height={H * 0.19} rx={W * 0.02} fill={k === 0 ? TONES[t][0] : "#fff"} />
                <rect x={x + W * 0.045} y={H * (0.22 + k * 0.24)} width={W * (k === 1 ? 0.12 : 0.16)} height={H * 0.035} rx={H * 0.017} fill={k === 0 ? TONES[t][2] : "#c3cad6"} />
              </g>
            ))}
          </g>
        );
      })}
    </Svg>
  );
};

/** Desk calendar with binder rings and a big date */
export const Calendar = ({ size = 110, tone = "peach", day = "28", className, style }: TP & { day?: string }) => {
  const id = useId();
  const W = size;
  const H = size * 0.96;
  const d = size * 0.07;
  const [hi, base, shade] = TONES[tone];
  const top = H * 0.12;
  return (
    <Svg w={W} h={H + d} className={className} style={style}>
      <defs>
        <LinGrad id={`${id}b`} from={PAPER[0]} to={PAPER[1]} x2={0} />
        <LinGrad id={`${id}h`} from={hi} to={base} x2={0} />
      </defs>
      <rect y={top + d} width={W} height={H - top} rx={W * 0.14} fill={PAPER[2]} />
      <rect y={top} width={W} height={H - top} rx={W * 0.14} fill={`url(#${id}b)`} />
      <path d={`M0 ${top + W * 0.14} Q0 ${top} ${W * 0.14} ${top} H${W * 0.86} Q${W} ${top} ${W} ${top + W * 0.14} V${top + H * 0.24} H0 Z`} fill={`url(#${id}h)`} />
      {[0.3, 0.7].map((x) => (
        <rect key={x} x={W * x - W * 0.045} y={0} width={W * 0.09} height={H * 0.24} rx={W * 0.045} fill={shade} />
      ))}
      <text x={W / 2} y={H * 0.83} textAnchor="middle" fontFamily="var(--font-poppins), sans-serif" fontWeight={600} fontSize={W * 0.4} letterSpacing={-W * 0.02} fill="#172333">
        {day}
      </text>
    </Svg>
  );
};

/** Automation gear */
export const Gear = ({ size = 110, tone = "mint", className, style }: TP) => {
  const id = useId();
  const s = size;
  const c = s / 2;
  const d = s * 0.08;
  const [hi, base, shade] = TONES[tone];
  const N = 8;
  const Ro = s * 0.46;
  const Ri = s * 0.36;
  const pts: string[] = [];
  for (let k = 0; k < N; k++) {
    const a = (k * 2 * Math.PI) / N;
    const w1 = (Math.PI / N) * 0.62;
    const w2 = (Math.PI / N) * 0.4;
    for (const [rad, ang] of [[Ri, a - w1], [Ro, a - w2], [Ro, a + w2], [Ri, a + w1]] as const) {
      pts.push(`${(c + rad * Math.cos(ang)).toFixed(2)},${(c + rad * Math.sin(ang)).toFixed(2)}`);
    }
  }
  const poly = pts.join(" ");
  return (
    <Svg w={s} h={s + d} className={className} style={style}>
      <defs>
        <LinGrad id={`${id}t`} from={hi} to={base} />
      </defs>
      <g strokeLinejoin="round" strokeWidth={s * 0.05}>
        <polygon points={poly} fill={shade} stroke={shade} transform={`translate(0 ${d})`} />
        <polygon points={poly} fill={`url(#${id}t)`} stroke={`url(#${id}t)`} />
      </g>
      <circle cx={c} cy={c} r={s * 0.14} fill={shade} />
      <circle cx={c} cy={c + s * 0.025} r={s * 0.11} fill="#f3f1ec" />
    </Svg>
  );
};

/** Trigger bolt */
export const Bolt = ({ size = 80, tone = "gold", className, style }: TP) => {
  const id = useId();
  const W = size * 0.72;
  const H = size;
  const d = size * 0.07;
  const [hi, base, shade] = TONES[tone];
  const p = `M${W * 0.58} 0 L${W * 0.06} ${H * 0.58} H${W * 0.46} L${W * 0.34} ${H} L${W * 0.94} ${H * 0.38} H${W * 0.54} L${W * 0.7} 0 Z`;
  return (
    <Svg w={W} h={H + d} className={className} style={style}>
      <defs>
        <LinGrad id={`${id}t`} from={hi} to={base} />
      </defs>
      <g strokeLinejoin="round" strokeWidth={size * 0.06}>
        <path d={p} fill={shade} stroke={shade} transform={`translate(0 ${d})`} />
        <path d={p} fill={`url(#${id}t)`} stroke={`url(#${id}t)`} />
      </g>
    </Svg>
  );
};

/** Email envelope with a notification dot */
export const Envelope = ({ size = 120, tone = "blue", className, style }: TP) => {
  const id = useId();
  const W = size;
  const H = size * 0.68;
  const d = size * 0.06;
  const [, base] = TONES[tone];
  return (
    <Svg w={W} h={H + d} className={className} style={style}>
      <defs>
        <LinGrad id={`${id}t`} from="#ffffff" to="#e9f0f9" x2={0} />
      </defs>
      <rect y={d} width={W} height={H} rx={W * 0.1} fill="#b8c7da" />
      <rect width={W} height={H} rx={W * 0.1} fill={`url(#${id}t)`} />
      <path d={`M${W * 0.08} ${H * 0.14} L${W * 0.5} ${H * 0.58} L${W * 0.92} ${H * 0.14}`} fill="none" stroke={base} strokeWidth={W * 0.045} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={W * 0.9} cy={H * 0.08} r={W * 0.1} fill={TONES.peach[1]} stroke="#fff" strokeWidth={W * 0.025} />
    </Svg>
  );
};

/** Project folder */
export const Folder = ({ size = 130, tone = "blue", className, style }: TP) => {
  const id = useId();
  const W = size;
  const H = size * 0.78;
  const d = size * 0.05;
  const [hi, base, shade] = TONES[tone];
  return (
    <Svg w={W} h={H + d} className={className} style={style}>
      <defs>
        <LinGrad id={`${id}f`} from={hi} to={base} x2={0} />
      </defs>
      <path d={`M0 ${W * 0.08} Q0 0 ${W * 0.08} 0 H${W * 0.36} L${W * 0.45} ${H * 0.12} H${W * 0.92} Q${W} ${H * 0.12} ${W} ${H * 0.22} V${H * 0.5} H0 Z`} fill={shade} />
      <rect x={W * 0.08} y={H * 0.12} width={W * 0.78} height={H * 0.5} rx={W * 0.04} fill="#fff" transform={`rotate(-4 ${W / 2} ${H / 2})`} />
      <rect y={H * 0.26 + d} width={W} height={H * 0.74} rx={W * 0.08} fill={shade} />
      <rect y={H * 0.26} width={W} height={H * 0.74} rx={W * 0.08} fill={`url(#${id}f)`} />
      <rect x={W * 0.1} y={H * 0.36} width={W * 0.3} height={H * 0.06} rx={H * 0.03} fill="#fff" opacity="0.55" />
    </Svg>
  );
};

/** Client badge: coin with a person silhouette */
export const ClientBadge = ({ size = 76, tone = "lilac", className, style }: TP) => {
  const id = useId();
  const s = size;
  const c = s / 2;
  const d = s * 0.08;
  const [hi, base, shade] = TONES[tone];
  return (
    <Svg w={s} h={s + d} className={className} style={style}>
      <defs>
        <radialGradient id={`${id}t`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={hi} />
          <stop offset="1" stopColor={base} />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <circle cx={c} cy={c} r={s * 0.5} />
        </clipPath>
      </defs>
      <circle cx={c} cy={c + d} r={s * 0.5} fill={shade} />
      <circle cx={c} cy={c} r={s * 0.5} fill={`url(#${id}t)`} />
      <g clipPath={`url(#${id}c)`} fill="#fff" opacity="0.95">
        <circle cx={c} cy={s * 0.4} r={s * 0.15} />
        <ellipse cx={c} cy={s * 0.93} rx={s * 0.3} ry={s * 0.27} />
      </g>
    </Svg>
  );
};

/** 2D app icon on a floating glass tile (pass any lucide icon from the product UI) */
export const IconToken = ({
  icon: Icon,
  color,
  size = 44,
  className,
  style,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  color: string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}) => (
  <span
    className={`mk-bob grid place-items-center rounded-2xl bg-white/90 shadow-[inset_0_0_0_1px_var(--mk-line),var(--mk-shadow)] ${className ?? ""}`}
    style={{ color, width: size, height: size, ...style }}
    aria-hidden
  >
    <Icon className="size-[45%]" aria-hidden />
  </span>
);
