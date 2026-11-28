"use client";

import { useState } from "react";
import { PHASE_INFO, type Phase } from "@/lib/constants";
import { cn } from "@/lib/utils";

const PHASES: Phase[] = ["menstrual", "follicular", "ovulation", "luteal"];

function polar(cx: number, cy: number, r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
}

export function phaseRanges(length: number, period: number): Record<Phase, [number, number]> {
  const ov = length - 14;
  return {
    menstrual: [1, period],
    follicular: [period + 1, ov - 2],
    ovulation: [ov - 1, ov + 1],
    luteal: [ov + 2, length],
  };
}

/**
 * Circular cycle visual. Arcs show the four phases (estimated), the
 * dot marks today. Phases are selectable via the legend buttons (and
 * by clicking an arc) so the detail is reachable by keyboard and
 * screen reader, not by colour alone.
 */
export function CycleRing({
  length,
  period,
  day,
  showFertile = true,
  size = 260,
  current,
  compact,
}: {
  length: number;
  period: number;
  day?: number;
  showFertile?: boolean;
  size?: number;
  current?: Phase;
  compact?: boolean;
}) {
  const [selected, setSelected] = useState<Phase | undefined>(current);
  const ranges = phaseRanges(length, period);
  const c = size / 2;
  const r = size / 2 - 18;
  const deg = (d: number) => ((d - 1) / length) * 360;
  const gap = 1.6;
  const ov = length - 14;
  const active = selected ?? current;
  const shownDay = day ? Math.min(day, length) : undefined;

  return (
    <div className={cn("flex flex-col items-center", !compact && "gap-5")}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={day ? `Cycle day ${day} of about ${length}, ${current ? PHASE_INFO[current].label : ""} phase` : "Cycle phases"}>
          <circle cx={c} cy={c} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={14} />
          {PHASES.map((p) => {
            const [s, e] = ranges[p];
            if (e < s) return null;
            const isActive = active === p;
            return (
              <path
                key={p}
                d={arc(c, c, r, deg(s) + gap / 2, deg(e + 1) - gap / 2)}
                fill="none"
                stroke={PHASE_INFO[p].color}
                strokeWidth={isActive ? 18 : 14}
                strokeLinecap="round"
                opacity={active && !isActive ? 0.45 : 1}
                className="cursor-pointer transition-all duration-300"
                onClick={() => setSelected(p)}
              />
            );
          })}
          {showFertile && (
            <path d={arc(c, c, r - 20, deg(ov - 5), deg(ov + 2))} fill="none" stroke="var(--phase-ovulation)" strokeWidth={4} strokeLinecap="round" strokeDasharray="2 5" opacity={0.9} />
          )}
          {/* day ticks */}
          {Array.from({ length }).map((_, i) => {
            const [x, y] = polar(c, c, r + 13, deg(i + 1) + 360 / length / 2);
            return <circle key={i} cx={x} cy={y} r={i + 1 === shownDay ? 0 : 1.1} fill="var(--line-strong)" />;
          })}
          {shownDay && (() => {
            const [x, y] = polar(c, c, r, deg(shownDay) + 360 / length / 2);
            return (
              <g>
                <circle cx={x} cy={y} r={13} fill="var(--surface)" stroke="var(--ink)" strokeWidth={2.5} />
                <circle cx={x} cy={y} r={4.5} fill="var(--ink)" />
              </g>
            );
          })()}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {day ? (
            <>
              <span className="text-xs font-semibold tracking-[0.1em] text-ink-subtle uppercase">Cycle day</span>
              <span className={cn("font-serif leading-none text-ink", size > 220 ? "text-6xl" : "text-5xl")}>{day}</span>
              {current && size >= 180 && <span className="mt-1.5 text-sm text-ink-muted">{PHASE_INFO[current].label.replace(" (estimated)", "")} phase</span>}
            </>
          ) : (
            <span className="max-w-[60%] text-sm text-ink-muted">Log a period to see your cycle</span>
          )}
        </div>
      </div>

      {!compact && (
        <div className="w-full">
          <div role="group" aria-label="Cycle phases" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PHASES.map((p) => {
              const [s, e] = ranges[p];
              const isActive = active === p;
              return (
                <button
                  key={p}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelected(p)}
                  className={cn("rounded-xl border px-3 py-2 text-left transition-colors", isActive ? "border-ink/20 bg-surface shadow-soft" : "border-transparent hover:bg-surface-2")}
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-ink">
                    <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: PHASE_INFO[p].color }} />
                    {PHASE_INFO[p].label.replace(" (estimated)", "")}
                    {current === p && <span className="sr-only">(current)</span>}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-subtle">
                    Days {s}–{e}
                  </span>
                </button>
              );
            })}
          </div>
          {active && (
            <p className="mt-3 rounded-xl bg-surface-2 px-4 py-3 text-sm text-ink-muted" aria-live="polite">
              <span className="font-medium text-ink">{PHASE_INFO[active].label}: </span>
              {PHASE_INFO[active].blurb}
            </p>
          )}
          {showFertile && (
            <p className="mt-2 flex items-center gap-2 text-xs text-ink-subtle">
              <svg width="22" height="6" aria-hidden>
                <line x1="1" y1="3" x2="21" y2="3" stroke="var(--phase-ovulation)" strokeWidth="3" strokeDasharray="2 4" strokeLinecap="round" />
              </svg>
              Estimated fertile window (days {ov - 5}–{ov + 1})
            </p>
          )}
        </div>
      )}
    </div>
  );
}
