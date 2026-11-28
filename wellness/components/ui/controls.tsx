"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Check, Plus } from "lucide-react";
import type { Mood } from "@/types";
import { MOODS } from "@/lib/constants";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Tooltip                                                              */
/* ------------------------------------------------------------------ */
export function Tooltip({ content, children, className }: { content: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <span className={cn("group/tt relative inline-flex", className)} aria-describedby={id}>
      {children}
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-max max-w-56 -translate-x-1/2 rounded-lg bg-[#26302c] px-2.5 py-1.5 text-xs text-[#f4f1ea] opacity-0 shadow-lift transition-opacity group-focus-within/tt:opacity-100 group-hover/tt:opacity-100"
      >
        {content}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Progress                                                             */
/* ------------------------------------------------------------------ */
export function ProgressRing({
  value,
  size = 120,
  stroke = 10,
  color = "var(--primary)",
  track = "var(--surface-3)",
  label,
  children,
}: {
  value: number; // 0..1
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  label: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} className="transition-[stroke-dashoffset] duration-700" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

export function ProgressBar({ value, label, color = "var(--primary)", className, showValue }: { value: number; label: string; color?: string; className?: string; showValue?: boolean }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className={className}>
      {showValue && (
        <div className="mb-1.5 flex justify-between text-xs text-ink-muted">
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
      )}
      <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-surface-3">
        <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Slider                                                               */
/* ------------------------------------------------------------------ */
/**
 * Custom pointer-driven slider (WAI-ARIA "slider" pattern).
 *
 * Replaces <input type="range">, whose behaviour differs across
 * browsers: iOS Safari ignores taps on the track and only moves when
 * the thumb itself is dragged. This version responds to taps and drags
 * anywhere on the track (mouse, touch, pen), follows the pointer
 * smoothly while dragging and snaps to the nearest step on release.
 * Keyboard: arrows, Page Up/Down, Home, End.
 */
export function Slider({
  label,
  value,
  onChange,
  min = 1,
  max = 5,
  step = 1,
  lowLabel,
  highLabel,
  valueText,
  color = "var(--primary)",
  icon,
}: {
  label: string;
  value: number | undefined;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  lowLabel?: string;
  highLabel?: string;
  valueText?: (v: number) => string;
  color?: string;
  icon?: ReactNode;
}) {
  const labelId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<number | null>(null); // 0..1 while dragging

  const range = max - min;
  const decimals = (String(step).split(".")[1] ?? "").length;
  const snap = (raw: number) => Math.min(max, Math.max(min, Number((Math.round((raw - min) / step) * step + min).toFixed(decimals))));
  const v = value === undefined ? snap((min + max) / 2) : value;
  const text = valueText ? valueText(v) : String(v);
  const fraction = drag ?? (value === undefined ? 0.5 : (v - min) / range);
  const steps = Math.round(range / step);

  const fractionAt = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
  };
  const commit = (f: number) => {
    const next = snap(min + f * range);
    if (next !== value) onChange(next);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    trackRef.current!.setPointerCapture(e.pointerId);
    const f = fractionAt(e.clientX);
    setDrag(f);
    commit(f);
    thumbRef.current?.focus({ preventScroll: true });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (drag === null) return;
    const f = fractionAt(e.clientX);
    setDrag(f);
    commit(f);
  };
  const end = () => setDrag(null);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const big = Math.max(step, step * Math.ceil(steps / 5));
    const map: Record<string, number> = {
      ArrowRight: v + step,
      ArrowUp: v + step,
      ArrowLeft: v - step,
      ArrowDown: v - step,
      PageUp: v + big,
      PageDown: v - big,
      Home: min,
      End: max,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    onChange(snap(map[e.key]));
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span id={labelId} className="flex items-center gap-2 text-[0.9375rem] font-medium text-ink">
          {icon}
          {label}
        </span>
        <span className={cn("text-sm tabular-nums", value === undefined ? "text-ink-subtle" : "font-semibold text-ink")} aria-hidden>
          {value === undefined ? "Not set" : text}
        </span>
      </div>
      <div
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        className="relative flex h-11 cursor-pointer touch-none items-center select-none"
      >
        <div className="relative h-2 w-full rounded-full bg-surface-3">
          {value !== undefined && <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${fraction * 100}%`, background: color }} />}
          {steps <= 10 &&
            Array.from({ length: steps + 1 }).map((_, i) => (
              <span key={i} aria-hidden className="absolute top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink-subtle/40" style={{ left: `${(i / steps) * 100}%` }} />
            ))}
        </div>
        <div
          ref={thumbRef}
          role="slider"
          tabIndex={0}
          aria-labelledby={labelId}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value === undefined ? undefined : v}
          aria-valuetext={value === undefined ? "Not set" : text}
          onKeyDown={onKeyDown}
          className={cn(
            "absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-surface shadow-[0_2px_6px_rgb(var(--shadow-color)/0.18)] focus-visible:outline-2 focus-visible:outline-offset-2",
            drag === null ? "transition-[left] duration-150 ease-out" : "scale-110",
          )}
          style={{ left: `${fraction * 100}%`, borderColor: value === undefined ? "var(--line-strong)" : color }}
        />
      </div>
      {(lowLabel || highLabel) && (
        <div className="-mt-1 flex justify-between text-xs text-ink-subtle" aria-hidden>
          <span>{lowLabel}</span>
          <span>{highLabel}</span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mood                                                                 */
/* ------------------------------------------------------------------ */
const moodColors: Record<Mood, string> = {
  great: "var(--sage)",
  good: "#c3d0bf",
  okay: "var(--sand)",
  low: "var(--lavender)",
  struggling: "var(--blush)",
};

/** Abstract face: mouth curvature encodes mood so it's never colour-only. */
export function MoodFace({ mood, size = 40, className }: { mood: Mood; size?: number; className?: string }) {
  const curve = { great: 8, good: 5, okay: 0, low: -4, struggling: -7 }[mood];
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className={className} aria-hidden>
      <path d="M20 2.5c10 0 17.5 7.4 17.5 17.6C37.5 30.4 30 37.5 19.6 37.5 9.4 37.5 2.5 30 2.5 20 2.5 9.8 10 2.5 20 2.5Z" fill={moodColors[mood]} />
      <circle cx="14.5" cy="17" r="1.8" fill="var(--ink)" />
      <circle cx="25.5" cy="17" r="1.8" fill="var(--ink)" />
      <path d={`M13 ${25 - curve / 3} Q20 ${25 + curve} 27 ${25 - curve / 3}`} stroke="var(--ink)" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function MoodSelector({ value, onChange, label = "How are you feeling?" }: { value?: Mood; onChange: (m: Mood) => void; label?: string }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-3 text-[0.9375rem] font-medium text-ink">{label}</legend>
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {[...MOODS].reverse().map((m) => {
          const active = value === m.id;
          return (
            <label
              key={m.id}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border px-1 py-3 transition-all has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--ring)]",
                active ? "border-primary bg-primary-soft" : "border-transparent bg-surface-2 hover:bg-surface-3",
              )}
            >
              <input type="radio" name={name} className="sr-only" checked={active} onChange={() => onChange(m.id)} />
              <MoodFace mood={m.id} size={34} className={cn("transition-transform", active && "scale-110")} />
              <span className={cn("text-xs", active ? "font-semibold text-ink" : "text-ink-muted")}>{m.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/* Chips (multi-select)                                                 */
/* ------------------------------------------------------------------ */
export function ChipGroup({
  label,
  options,
  value,
  onChange,
  allowCustom,
  hideLegend,
}: {
  label: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  allowCustom?: boolean;
  hideLegend?: boolean;
}) {
  const [custom, setCustom] = useState("");
  const [adding, setAdding] = useState(false);
  const all = [...options, ...value.filter((v) => !options.includes(v))];
  const toggle = (o: string) => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o]);
  return (
    <fieldset>
      <legend className={cn("mb-3 text-[0.9375rem] font-medium text-ink", hideLegend && "sr-only")}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {all.map((o) => {
          const active = value.includes(o);
          return (
            <button
              key={o}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(o)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors",
                active ? "border-primary bg-primary text-on-primary" : "border-line-strong bg-surface text-ink hover:border-ink-subtle",
              )}
            >
              {active && <Check aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} />}
              {o}
            </button>
          );
        })}
        {allowCustom &&
          (adding ? (
            <form
              className="flex items-center gap-1"
              onSubmit={(e) => {
                e.preventDefault();
                const c = custom.trim();
                if (c && !all.includes(c)) onChange([...value, c]);
                setCustom("");
                setAdding(false);
              }}
            >
              <label className="sr-only" htmlFor={`${label}-custom`}>
                Custom item
              </label>
              <input
                id={`${label}-custom`}
                autoFocus
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                onBlur={() => !custom && setAdding(false)}
                placeholder="Type and press enter"
                className="h-9 w-44 rounded-full border border-primary bg-surface px-3.5 text-sm focus:outline-none"
              />
            </form>
          ) : (
            <button type="button" onClick={() => setAdding(true)} className="inline-flex h-9 items-center gap-1 rounded-full border border-dashed border-line-strong px-3.5 text-sm text-ink-muted hover:text-ink">
              <Plus aria-hidden className="h-3.5 w-3.5" /> Add your own
            </button>
          ))}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/* Option cards (single/multi choice with description)                  */
/* ------------------------------------------------------------------ */
export function OptionCard({
  selected,
  onClick,
  title,
  description,
  icon,
  multi,
  tone = "sage",
}: {
  selected: boolean;
  onClick: () => void;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  multi?: boolean;
  tone?: "blush" | "sage" | "lavender" | "sand";
}) {
  const tint = { blush: "bg-tint-blush", sage: "bg-tint-sage", lavender: "bg-tint-lavender", sand: "bg-tint-sand" }[tone];
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all",
        selected ? "border-primary bg-surface shadow-soft ring-1 ring-primary" : "border-line bg-surface hover:border-line-strong",
      )}
    >
      {icon && <span className={cn("inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink", tint)}>{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-ink">{title}</span>
        {description && <span className="mt-0.5 block text-sm text-ink-muted">{description}</span>}
      </span>
      <span
        aria-hidden
        className={cn(
          "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center border transition-colors",
          multi ? "rounded-md" : "rounded-full",
          selected ? "border-primary bg-primary text-on-primary" : "border-line-strong",
        )}
      >
        {selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Stat                                                                 */
/* ------------------------------------------------------------------ */
export function Stat({ label, value, sub, className }: { label: string; value: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <p className="mt-1 font-serif text-[1.75rem] leading-none text-ink tabular-nums">{value}</p>
      {sub && <p className="mt-1.5 text-xs text-ink-subtle">{sub}</p>}
    </div>
  );
}
