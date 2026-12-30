import { useId } from "react";

export type Bar3DItem = { id: string; label: string; value: number | null; color?: string };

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
  const values = items.flatMap((item) => item.value !== null && Number.isFinite(item.value) ? [item.value] : []);
  const ceiling = max ?? Math.max(0, ...values);
  const width = Math.max(300, items.length * 64 + 36);
  const slot = (width - 36) / Math.max(items.length, 1);
  const barWidth = Math.min(42, slot * 0.55);
  const depth = 9;
  const base = 145;

  return (
    <figure aria-labelledby={id} className="min-w-0">
      <figcaption id={id} className="sr-only">{title}</figcaption>
      <svg viewBox={`0 0 ${width} 180`} className="block h-auto w-full" style={minWidth ? { minWidth } : undefined} aria-hidden="true">
        {[40, 75, 110, base].map((y) => <path key={y} d={`M 18 ${y} H ${width - 18}`} stroke="currentColor" strokeOpacity={y === base ? 0.24 : 0.09} strokeDasharray={y === base ? undefined : "3 5"} />)}
        {items.map((item, index) => {
          const center = 18 + slot * (index + 0.5);
          const x = center - barWidth / 2;
          const y = base - getBar3DHeight(item.value, ceiling);
          const color = item.color ?? "var(--primary)";
          const label = item.label.length > 13 ? `${item.label.slice(0, 11)}…` : item.label;
          return (
            <g key={item.id} className="group">
              <title>{item.label}: {item.value === null ? "Unavailable" : full(item.value)}</title>
              <ellipse cx={center + 4} cy={base + 3} rx={barWidth / 2 + 7} ry="4" fill="currentColor" fillOpacity="0.12" />
              {item.value !== null && y < base && <>
                <path d={`M ${x} ${y} l ${depth} -${depth} h ${barWidth} l -${depth} ${depth} Z`} fill={color} />
                <path d={`M ${x} ${y} l ${depth} -${depth} h ${barWidth} l -${depth} ${depth} Z`} fill="white" fillOpacity="0.34" />
                <path d={`M ${x + barWidth} ${y} l ${depth} -${depth} v ${base - y} l -${depth} ${depth} Z`} fill={color} />
                <path d={`M ${x + barWidth} ${y} l ${depth} -${depth} v ${base - y} l -${depth} ${depth} Z`} fill="black" fillOpacity="0.3" />
                <rect x={x} y={y} width={barWidth} height={base - y} rx="1" fill={color} className="transition-opacity group-hover:opacity-85 motion-reduce:transition-none" />
              </>}
              <path d={`M ${x} ${base} h ${barWidth}`} stroke={color} strokeWidth="2" strokeOpacity="0.6" />
              <text x={center + 3} y={Math.max(18, y - 12)} textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="700">{item.value === null ? "—" : format(item.value)}</text>
              <text x={center + 3} y="168" textAnchor="middle" fill="currentColor" fillOpacity="0.75" fontSize="11">{label}</text>
            </g>
          );
        })}
      </svg>
      <ul className="sr-only">{items.map((item) => <li key={item.id}>{item.label}: {item.value === null ? "Unavailable" : full(item.value)}</li>)}</ul>
    </figure>
  );
};

export default Bar3D;
