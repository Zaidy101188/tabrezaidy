import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, XCircle, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type BadgeTone = "neutral" | "forest" | "blush" | "sage" | "lavender" | "sand" | "success" | "warning" | "error" | "info" | "caution";

const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-surface-2 text-ink-muted",
  forest: "bg-primary-soft text-primary",
  blush: "bg-blush text-rose-ink",
  sage: "bg-tint-sage text-sage-ink",
  lavender: "bg-lavender text-lavender-ink",
  sand: "bg-sand text-sand-ink",
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  error: "bg-error-bg text-error",
  info: "bg-info-bg text-info",
  caution: "bg-caution-bg text-caution",
};

export function Badge({ tone = "neutral", children, className, icon }: { tone?: BadgeTone; children: ReactNode; className?: string; icon?: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", badgeTones[tone], className)}>
      {icon}
      {children}
    </span>
  );
}

type NoticeTone = "info" | "success" | "warning" | "error" | "caution";
const noticeMeta: Record<NoticeTone, { icon: LucideIcon; cls: string; label: string }> = {
  info: { icon: Info, cls: "bg-info-bg text-info", label: "Information" },
  success: { icon: CheckCircle2, cls: "bg-success-bg text-success", label: "Success" },
  warning: { icon: AlertTriangle, cls: "bg-warning-bg text-warning", label: "Warning" },
  error: { icon: XCircle, cls: "bg-error-bg text-error", label: "Error" },
  caution: { icon: ShieldAlert, cls: "bg-caution-bg text-caution", label: "Health caution" },
};

/** Inline message. `caution` is reserved for medical-safety messaging. */
export function Notice({
  tone = "info",
  title,
  children,
  className,
  action,
  compact,
}: {
  tone?: NoticeTone;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  const m = noticeMeta[tone];
  const Icon = m.icon;
  return (
    <div role={tone === "error" ? "alert" : undefined} className={cn("flex gap-3 rounded-2xl", compact ? "p-3" : "p-4", m.cls, className)}>
      <Icon aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="min-w-0 flex-1 text-sm leading-relaxed">
        <span className="sr-only">{m.label}: </span>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && "mt-0.5", "text-ink [&_a]:font-medium [&_a]:underline")}>{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  className,
}: {
  icon: LucideIcon;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center rounded-card border border-dashed border-line-strong px-6 py-10 text-center", className)}>
      <span className="relative mb-4 inline-flex h-14 w-14 items-center justify-center">
        <svg aria-hidden viewBox="0 0 56 56" className="absolute inset-0 h-full w-full text-tint-sage">
          <path fill="currentColor" d="M28 2c13 0 26 9 26 25S42 54 27 54 2 43 2 28 15 2 28 2Z" />
        </svg>
        <Icon aria-hidden className="relative h-6 w-6 text-sage-ink" />
      </span>
      <p className="font-semibold text-ink">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-ink-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skeleton rounded-xl", className)} />;
}

export function LoadingCard({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-3 rounded-card bg-surface p-6">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}

export function ErrorState({ title = "Something didn't load", children, onRetry }: { title?: string; children?: ReactNode; onRetry?: () => void }) {
  return (
    <Notice tone="error" title={title} action={onRetry && <button onClick={onRetry} className="text-sm font-semibold underline">Try again</button>}>
      {children ?? "Your data is safe. Please try again in a moment."}
    </Notice>
  );
}

export function SectionTitle({ children, action, id, className }: { children: ReactNode; action?: ReactNode; id?: string; className?: string }) {
  return (
    <div className={cn("mb-3 flex items-end justify-between gap-3", className)}>
      <h2 id={id} className="font-serif text-2xl leading-tight text-ink">
        {children}
      </h2>
      {action}
    </div>
  );
}
