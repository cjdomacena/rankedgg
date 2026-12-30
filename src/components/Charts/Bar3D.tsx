import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import HeroIcon from "../Heroes/HeroIcon";

export type Bar3DItem = { id: string; label: string; value: number | null; color?: string; heroId?: number | null; player?: string; stat?: string };

type Props = {
  title: string;
  items: Bar3DItem[];
  max?: number;
  minWidth?: number;
};

const format = (value: number) => new Intl.NumberFormat("en-US", {
  notation: value >= 10_000 ? "compact" : "standard",
  maximumFractionDigits: 1,
}).format(value);

const full = (value: number) => new Intl.NumberFormat("en-US").format(value);

export const getBar3DHeight = (value: number | null, max: number) =>
  value === null || !Number.isFinite(value) || value <= 0 || !Number.isFinite(max) || max <= 0
    ? 0
    : Math.min(value / max, 1) * 105;

const Bar3D = ({ title, items, max, minWidth }: Props) => {
  const id = useId();
  const reducedMotion = useReducedMotion();
  const transition = { duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] as const };
  const values = items.flatMap((item) => item.value !== null && Number.isFinite(item.value) ? [item.value] : []);
  const ceiling = max ?? Math.max(0, ...values);
  const width = Math.max(300, items.length * 64 + 36);
  const slot = (width - 36) / Math.max(items.length, 1);
  const barWidth = Math.min(32, slot * 0.45);
  const depth = 7;
  const base = 125;

  return (
    <figure aria-labelledby={id} className="min-w-0">
      <figcaption id={id} className="sr-only">{title}</figcaption>
      <div className="relative" style={minWidth ? { minWidth } : undefined}>
      <svg viewBox={`0 0 ${width} 160`} className="block h-auto w-full" aria-hidden="true">
        <path d={`M 18 ${base} H ${width - 18}`} stroke="currentColor" strokeOpacity="0.13" />
        {items.map((item, index) => {
          const center = 18 + slot * (index + 0.5);
          const x = center - barWidth / 2;
          const height = getBar3DHeight(item.value, ceiling);
          const y = base - height;
          const color = item.color ?? "var(--primary)";
          const label = item.label.length > 13 ? `${item.label.slice(0, 11)}…` : item.label;
          const top = `M ${x} ${y} l ${depth} -${depth} h ${barWidth} l -${depth} ${depth} Z`;
          const side = `M ${x + barWidth} ${y} l ${depth} -${depth} v ${height} l -${depth} ${depth} Z`;
          return (
            <g key={item.id} className="group animate-[bar-reveal_350ms_ease-out_both] motion-reduce:animate-none" style={{ animationDelay: `${index * 25}ms` }}>
              <title>{`${item.label}: ${item.value === null ? "Unavailable" : full(item.value)}`}</title>
              <motion.path d={top} opacity={height > 0 ? 1 : 0} initial={false} animate={{ d: top, opacity: height > 0 ? 1 : 0 }} transition={transition} fill={color} />
              <motion.path d={top} opacity={height > 0 ? 0.22 : 0} initial={false} animate={{ d: top, opacity: height > 0 ? 0.22 : 0 }} transition={transition} fill="white" />
              <motion.path d={side} initial={false} animate={{ d: side }} transition={transition} fill={color} />
              <motion.path d={side} opacity={height > 0 ? 0.28 : 0} initial={false} animate={{ d: side, opacity: height > 0 ? 0.28 : 0 }} transition={transition} fill="black" />
              <motion.rect x={x} y={y} width={barWidth} height={height} rx="1" initial={false} animate={{ attrY: y, height }} transition={transition} fill={color} className="opacity-90 transition-opacity group-hover:opacity-100 motion-reduce:transition-none" />
              <motion.text x={center + 2} y={Math.max(12, y - 10)} initial={false} animate={{ attrY: Math.max(12, y - 10) }} transition={transition} textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="600">{item.value === null ? "—" : format(item.value)}</motion.text>
              {!item.heroId && <text x={center + 2} y="148" textAnchor="middle" fill="currentColor" fillOpacity="0.65" fontSize="10">{label}</text>}
            </g>
          );
        })}
      </svg>
      {items.map((item, index) => {
        if (!item.heroId) return null;
        const center = 18 + slot * (index + 0.5);
        const details = [
          ...(item.player ? [{ label: "Player", value: item.player }] : []),
          ...(item.stat ? [{ label: item.stat, value: item.value === null ? "Unavailable" : full(item.value) }] : []),
        ];
        return <div key={item.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${center / width * 100}%`, top: "87.5%" }}>
          <HeroIcon heroIndex={item.heroId} className="size-6 rounded-md p-0 sm:size-7" link details={details} />
        </div>;
      })}
      </div>
      <ul className="sr-only">{items.map((item) => <li key={item.id}>{item.label}: {item.value === null ? "Unavailable" : full(item.value)}</li>)}</ul>
    </figure>
  );
};

export default Bar3D;
