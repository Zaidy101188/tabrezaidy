import { cn } from "@/lib/utils";

/** Minimal inline trend line. Gaps (undefined) break the line. */
export function Sparkline({
  values,
  min = 1,
  max = 5,
  color = "var(--primary)",
  className,
  label,
  height = 36,
}: {
  values: (number | undefined)[];
  min?: number;
  max?: number;
  color?: string;
  className?: string;
  label: string;
  height?: number;
}) {
  const w = 120;
  const h = height;
  const step = values.length > 1 ? w / (values.length - 1) : w;
  const y = (v: number) => h - 3 - ((v - min) / (max - min || 1)) * (h - 6);
  const segs: string[] = [];
  let cur = "";
  // Missing days are bridged so a short trend still reads as one line.
  values.forEach((v, i) => {
    if (v === undefined) return;
    cur += `${cur ? "L" : "M"}${(i * step).toFixed(1)} ${y(v).toFixed(1)} `;
  });
  if (cur) segs.push(cur);
  const lastIdx = values.map((v, i) => (v !== undefined ? i : -1)).filter((i) => i >= 0).at(-1);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={cn("h-9 w-full overflow-visible", className)} role="img" aria-label={label}>
      {segs.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      ))}
      {lastIdx !== undefined && <circle cx={lastIdx * step} cy={y(values[lastIdx]!)} r={3} fill={color} vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}
