import { cn } from "@/lib/utils";
import type { Article } from "@/data/library";

export function Logo({ className, withWord = true }: { className?: string; withWord?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-primary", className)}>
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
        <path d="M16 3c7.5 0 13 5.8 13 13.2C29 24 23.3 29 16.2 29 8.6 29 3 23.6 3 16.4 3 8.9 8.6 3 16 3Z" fill="currentColor" />
        <path d="M9.5 18.5c3.2-5.6 8-8.4 13.5-8-1.4 6.4-6 10.6-13.5 8Z" fill="var(--bg)" opacity="0.92" />
        <circle cx="20.6" cy="13.3" r="1.1" fill="currentColor" />
      </svg>
      {withWord && <span className="font-serif text-[1.6rem] leading-none tracking-tight text-ink">Wren</span>}
    </span>
  );
}

/** Soft organic blob used as background ornament. */
export function Blob({ className, variant = 0 }: { className?: string; variant?: 0 | 1 | 2 }) {
  const d = [
    "M421 79c58 52 82 147 54 228s-110 147-205 151-191-46-226-125S30 147 92 86 363 27 421 79Z",
    "M392 53c71 37 118 126 99 213s-102 171-197 179S93 391 57 305 33 96 107 49 321 16 392 53Z",
    "M455 145c33 84 7 191-66 249s-197 66-280 22S-3 271 25 186 128 33 230 22s192 39 225 123Z",
  ][variant];
  return (
    <svg viewBox="0 0 500 500" className={className} aria-hidden>
      <path d={d} fill="currentColor" />
    </svg>
  );
}

const toneFill: Record<Article["tone"], [string, string, string]> = {
  blush: ["var(--tint-blush)", "var(--blush)", "var(--rose)"],
  sage: ["var(--tint-sage)", "var(--sage)", "var(--sage-ink)"],
  lavender: ["var(--tint-lavender)", "var(--lavender)", "var(--lavender-ink)"],
  sand: ["var(--tint-sand)", "var(--sand)", "var(--sand-ink)"],
};

/** Generative, abstract article art — no stock photography required. */
export function ArticleArt({ tone, motif, className, seed = 0 }: { tone: Article["tone"]; motif: Article["motif"]; className?: string; seed?: number }) {
  const [bg, mid, deep] = toneFill[tone];
  const r = (n: number) => ((seed * 37 + n * 13) % 40) - 20;
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className={cn("block h-full w-full", className)} aria-hidden>
      <rect width="320" height="200" fill={bg} />
      {motif === "circle" && (
        <>
          <circle cx={190 + r(1)} cy="100" r="78" fill={mid} />
          <circle cx={190 + r(1)} cy="100" r="78" fill="none" stroke={deep} strokeWidth="1.2" strokeDasharray="3 6" transform={`rotate(${r(2)} ${190 + r(1)} 100)`} />
          <circle cx={120 + r(3)} cy="78" r="22" fill={deep} opacity="0.75" />
        </>
      )}
      {motif === "wave" && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M-10 ${120 + i * 22} C 60 ${80 + i * 22 + r(i)}, 140 ${160 + i * 18}, 200 ${110 + i * 22} S 300 ${90 + i * 20}, 340 ${120 + i * 22}`} fill="none" stroke={i % 2 ? deep : mid} strokeWidth={i === 1 ? 10 : 5} strokeLinecap="round" opacity={i === 1 ? 0.9 : 0.8} />
          ))}
        </>
      )}
      {motif === "leaf" && (
        <>
          <path d={`M60 180 C 90 ${70 + r(1)}, 190 30, 270 40 C 250 120, 170 170, 60 180Z`} fill={mid} />
          <path d="M70 175 C 130 130, 190 90, 262 46" stroke={deep} strokeWidth="2" fill="none" />
          <circle cx={250 + r(2) / 2} cy="150" r="16" fill={deep} opacity="0.6" />
        </>
      )}
      {motif === "arc" && (
        <>
          <path d="M40 200 A 120 120 0 0 1 280 200" fill={mid} />
          <path d="M80 200 A 80 80 0 0 1 240 200" fill="none" stroke={deep} strokeWidth="8" />
          <circle cx={160 + r(1)} cy="58" r="14" fill={deep} />
        </>
      )}
      {motif === "dots" && (
        <>
          {Array.from({ length: 28 }).map((_, i) => {
            const x = 30 + (i % 7) * 44;
            const y = 36 + Math.floor(i / 7) * 42;
            const big = (i + seed) % 5 === 0;
            return <circle key={i} cx={x} cy={y} r={big ? 13 : 5} fill={big ? deep : mid} opacity={big ? 0.8 : 1} />;
          })}
        </>
      )}
      {motif === "moon" && (
        <>
          <circle cx="200" cy="96" r="64" fill={mid} />
          <circle cx={226 + r(1) / 3} cy="78" r="58" fill={bg} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={60 + i * 34 + r(i) / 2} cy={50 + ((i * 47) % 100)} r="2.5" fill={deep} />
          ))}
        </>
      )}
    </svg>
  );
}
