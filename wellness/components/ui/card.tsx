import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Tone = "default" | "blush" | "sage" | "lavender" | "sand" | "sunken" | "forest";

const tones: Record<Tone, string> = {
  default: "bg-surface border border-line/70 shadow-soft",
  blush: "bg-tint-blush",
  sage: "bg-tint-sage",
  lavender: "bg-tint-lavender",
  sand: "bg-tint-sand",
  sunken: "bg-surface-2",
  forest: "bg-[#344c43] text-[#f4f1ea] [:root[data-theme=dark]_&]:bg-[#22352d]",
};

type CardProps = ComponentProps<"div"> & { tone?: Tone; as?: "div" | "section" | "article" | "li"; padded?: boolean };

export function Card({ tone = "default", as = "div", padded = true, className, ...rest }: CardProps) {
  const As = as as "div";
  return <As className={cn("rounded-card", tones[tone], padded && "p-5 sm:p-6", className)} {...rest} />;
}

export function CardHeader({
  title,
  eyebrow,
  description,
  action,
  icon,
  className,
  level = 2,
  id,
}: {
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
  level?: 2 | 3;
  id?: string;
}) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <div className={cn("mb-4 flex items-start justify-between gap-4", className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon && <span className="mt-0.5 shrink-0 text-ink-muted">{icon}</span>}
        <div className="min-w-0">
          {eyebrow && <p className="mb-1 text-xs font-semibold tracking-[0.08em] text-ink-subtle uppercase">{eyebrow}</p>}
          <H id={id} className="text-[1.0625rem] leading-snug font-semibold text-ink">
            {title}
          </H>
          {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
