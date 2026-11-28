"use client";

import { useId, useState, type ReactNode } from "react";
import { Table2, LineChart as LineIcon } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";

export interface SeriesDef {
  key: string;
  label: string;
  color: string;
  dash?: string; // distinguishes series without relying on colour
  format?: (v: number) => string;
}

const axis = { stroke: "var(--ink-subtle)", fontSize: 12, tickLine: false, axisLine: false } as const;

function ChartTooltip({ active, payload, label, series }: { active?: boolean; payload?: { dataKey: string; value: number }[]; label?: string; series: SeriesDef[] }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-lift">
      <p className="mb-1 font-semibold text-ink">{label}</p>
      {payload.map((p) => {
        const s = series.find((x) => x.key === p.dataKey);
        if (!s || p.value === undefined || p.value === null) return null;
        return (
          <p key={p.dataKey} className="flex items-center gap-2 text-ink-muted">
            <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: s.color }} />
            {s.label}: <span className="font-semibold text-ink">{s.format ? s.format(p.value) : p.value}</span>
          </p>
        );
      })}
    </div>
  );
}

function LegendSwatch({ s }: { s: SeriesDef }) {
  return (
    <svg width="22" height="8" aria-hidden className="shrink-0">
      <line x1="1" y1="4" x2="21" y2="4" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dash} strokeLinecap="round" />
    </svg>
  );
}

/**
 * Frame for every chart: title, summary for screen readers, legend,
 * and a "View as table" toggle so the data is available without
 * reading a visual.
 */
export function ChartFrame({
  title,
  description,
  summary,
  series,
  data,
  labelKey = "label",
  children,
  className,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  summary: string;
  series: SeriesDef[];
  data: Record<string, unknown>[];
  labelKey?: string;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}) {
  const [table, setTable] = useState(false);
  const id = useId();
  return (
    <figure className={cn("rounded-card border border-line/70 bg-surface p-5 shadow-soft sm:p-6", className)} aria-labelledby={`${id}-t`}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id={`${id}-t`} className="text-[1.0625rem] font-semibold text-ink">
            {title}
          </h3>
          {description && <p className="mt-0.5 text-sm text-ink-muted">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <button
            onClick={() => setTable((t) => !t)}
            aria-pressed={table}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line-strong px-3 text-xs font-medium text-ink-muted hover:text-ink"
          >
            {table ? <LineIcon aria-hidden className="h-3.5 w-3.5" /> : <Table2 aria-hidden className="h-3.5 w-3.5" />}
            {table ? "View chart" : "View as table"}
          </button>
        </div>
      </div>
      <figcaption className="sr-only">{summary}</figcaption>
      {table ? (
        <div className="max-h-72 overflow-auto rounded-xl border border-line">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-surface-2 text-xs text-ink-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">
                  Date
                </th>
                {series.map((s) => (
                  <th key={s.key} scope="col" className="px-3 py-2 font-medium">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-t border-line">
                  <th scope="row" className="px-3 py-1.5 font-normal text-ink-muted">
                    {String(row[labelKey])}
                  </th>
                  {series.map((s) => {
                    const v = row[s.key] as number | undefined;
                    return (
                      <td key={s.key} className="px-3 py-1.5 text-ink tabular-nums">
                        {v === undefined || v === null ? "—" : s.format ? s.format(v) : v}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div aria-hidden>{children}</div>
      )}
      {series.length > 1 && !table && (
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Legend">
          {series.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5 text-xs text-ink-muted">
              <LegendSwatch s={s} /> {s.label}
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}

export function TrendLines({
  data,
  series,
  domain = [1, 5],
  height = 240,
  area,
  ticks,
  reference,
}: {
  data: Record<string, unknown>[];
  series: SeriesDef[];
  domain?: [number, number];
  height?: number;
  area?: boolean;
  ticks?: number[];
  reference?: { y: number; label: string };
}) {
  const Chart = area ? AreaChart : LineChart;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <Chart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis dataKey="label" {...axis} minTickGap={24} />
        <YAxis domain={domain} ticks={ticks} {...axis} allowDecimals={false} />
        <Tooltip content={<ChartTooltip series={series} />} cursor={{ stroke: "var(--line-strong)" }} />
        {reference && <ReferenceLine y={reference.y} stroke="var(--line-strong)" strokeDasharray="4 4" label={{ value: reference.label, fill: "var(--ink-subtle)", fontSize: 11, position: "insideTopRight" }} />}
        {series.map((s) =>
          area ? (
            <Area key={s.key} type="monotoneX" dataKey={s.key} stroke={s.color} strokeWidth={2.25} strokeDasharray={s.dash} fill={s.color} fillOpacity={0.14} connectNulls dot={false} activeDot={{ r: 4 }} />
          ) : (
            <Line key={s.key} type="monotoneX" dataKey={s.key} stroke={s.color} strokeWidth={2.25} strokeDasharray={s.dash} connectNulls dot={false} activeDot={{ r: 4 }} />
          ),
        )}
        <Legend content={() => null} />
      </Chart>
    </ResponsiveContainer>
  );
}

export function Bars({
  data,
  series,
  height = 240,
  layout = "horizontal",
  labelKey = "label",
  stacked,
  domain,
}: {
  data: Record<string, unknown>[];
  series: SeriesDef[];
  height?: number;
  layout?: "horizontal" | "vertical";
  labelKey?: string;
  stacked?: boolean;
  domain?: [number, number];
}) {
  const vertical = layout === "vertical";
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={vertical ? "vertical" : "horizontal"} margin={{ top: 4, right: 12, left: vertical ? 8 : -18, bottom: 0 }} barCategoryGap={vertical ? 6 : "20%"}>
        <CartesianGrid horizontal={!vertical} vertical={vertical} stroke="var(--line)" />
        {vertical ? (
          <>
            <XAxis type="number" {...axis} allowDecimals={false} domain={domain} />
            <YAxis type="category" dataKey={labelKey} {...axis} width={128} />
          </>
        ) : (
          <>
            <XAxis dataKey={labelKey} {...axis} minTickGap={12} />
            <YAxis {...axis} allowDecimals={false} domain={domain} />
          </>
        )}
        <Tooltip content={<ChartTooltip series={series} />} cursor={{ fill: "var(--surface-2)" }} />
        {series.map((s, i) => (
          <Bar key={s.key} dataKey={s.key} fill={s.color} stackId={stacked ? "a" : undefined} radius={stacked && i < series.length - 1 ? 0 : vertical ? [0, 6, 6, 0] : [6, 6, 0, 0]} maxBarSize={vertical ? 22 : 36} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
