import { Bell, Droplets, Home, HeartPulse, NotebookPen, ChartNoAxesCombined, CircleUserRound, Wind } from "lucide-react";
import { CycleRing } from "@/components/cycle/cycle-ring";
import { MoodFace } from "@/components/ui/controls";
import { cn } from "@/lib/utils";

/** Static, decorative device mockup assembled from the real UI components. */
export function PhonePreview({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative w-[290px] rounded-[2.6rem] border border-line bg-[#1f2a26] p-2.5 shadow-lift", className)}>
      <div className="overflow-hidden rounded-[2.1rem] bg-bg">
        <div className="flex items-center justify-between px-6 pt-3 text-[0.625rem] font-semibold text-ink">
          <span>9:41</span>
          <span className="h-5 w-20 rounded-full bg-[#1f2a26]" />
          <span>●●●</span>
        </div>
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center justify-between">
            <p className="text-[0.625rem] text-ink-muted">Tuesday 14 May</p>
            <Bell className="h-3.5 w-3.5 text-ink-muted" />
          </div>
          <p className="mt-0.5 font-serif text-[1.45rem] leading-tight text-ink">Good morning, Maya.</p>
          <p className="font-serif text-[0.8rem] text-ink-muted italic">Your body, your rhythm.</p>

          <div className="mt-3 flex items-center gap-3 rounded-2xl bg-surface p-3 shadow-soft">
            <div className="shrink-0">
              <CycleRing length={29} period={5} day={13} current="follicular" showFertile={false} size={96} compact />
            </div>
            <div>
              <p className="text-[0.6rem] font-semibold tracking-wide text-ink-subtle uppercase">Next period</p>
              <p className="text-sm font-semibold text-ink">In 16 days</p>
              <p className="mt-1 text-[0.6rem] leading-snug text-ink-muted">Energy often builds in this phase.</p>
            </div>
          </div>

          <div className="mt-2.5 rounded-2xl bg-surface p-3 shadow-soft">
            <p className="text-[0.65rem] font-semibold text-ink">How are you, really?</p>
            <div className="mt-2 grid grid-cols-5 gap-1">
              {(["great", "good", "okay", "low", "struggling"] as const).map((m, i) => (
                <div key={m} className={cn("flex flex-col items-center rounded-xl py-1.5", i === 1 ? "bg-primary-soft ring-1 ring-primary" : "bg-surface-2")}>
                  <MoodFace mood={m} size={22} />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-tint-sage p-2.5">
              <Wind className="h-3.5 w-3.5 text-sage-ink" />
              <p className="mt-1.5 text-[0.65rem] font-semibold text-ink">2-min breathing</p>
            </div>
            <div className="rounded-2xl bg-tint-blush p-2.5">
              <Droplets className="h-3.5 w-3.5 text-rose-ink" />
              <p className="mt-1.5 text-[0.65rem] font-semibold text-ink">Log period</p>
            </div>
          </div>
        </div>
        <div className="mt-1 grid grid-cols-5 border-t border-line bg-surface px-2 pt-2 pb-4">
          {[Home, HeartPulse, NotebookPen, ChartNoAxesCombined, CircleUserRound].map((I, i) => (
            <span key={i} className={cn("flex justify-center", i === 0 ? "text-primary" : "text-ink-subtle")}>
              <I className="h-4 w-4" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
