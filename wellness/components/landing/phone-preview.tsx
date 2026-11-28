import { ChartNoAxesCombined, CircleUserRound, Droplets, Heart, Home, NotebookPen, Plus, ShieldCheck, Stethoscope, Wind } from "lucide-react";
import { CycleRing } from "@/components/cycle/cycle-ring";
import { MoodFace } from "@/components/ui/controls";
import { Logo } from "@/components/illustrations";
import { cn } from "@/lib/utils";

/**
 * Decorative device mockup modelled on a current-generation iPhone Pro
 * (6.3" class, 402 × 874 pt screen, Dynamic Island, titanium-style
 * frame). The screen is laid out at true point size using the app's real
 * components, then scaled as a whole — so typography, spacing and
 * proportions match what the app looks like on an actual phone.
 */

const W = 402; // screen width in pt
const H = 874; // screen height in pt
const BEZEL = 11; // black border between frame and display
const FRAME = 4; // metal band

function StatusBar() {
  return (
    <div className="absolute inset-x-0 top-0 z-20 flex h-[54px] items-center justify-between px-[34px] pt-[6px] text-[#1c1c1e]">
      <span className="w-[54px] text-center text-[17px] font-semibold tracking-[-0.02em]" style={{ fontFamily: "-apple-system, 'SF Pro Text', 'Inter Variable', system-ui, sans-serif" }}>
        9:41
      </span>
      <span className="flex items-center gap-[6px]">
        {/* Cellular */}
        <svg width="19" height="12" viewBox="0 0 19 12" fill="currentColor">
          <rect x="0" y="7.5" width="3.2" height="4.5" rx="1" />
          <rect x="5.2" y="5" width="3.2" height="7" rx="1" />
          <rect x="10.4" y="2.5" width="3.2" height="9.5" rx="1" />
          <rect x="15.6" y="0" width="3.2" height="12" rx="1" />
        </svg>
        {/* Wi-Fi */}
        <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor">
          <path d="M8.5 2.4c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8.5.7 10.2 10.2 0 0 0 1.3 3.6l1.2 1.2a8.5 8.5 0 0 1 6-2.4Z" />
          <path d="M8.5 5.8c1.4 0 2.6.5 3.6 1.4l1.2-1.2A6.8 6.8 0 0 0 8.5 4.1 6.8 6.8 0 0 0 3.7 6l1.2 1.2c1-.9 2.2-1.4 3.6-1.4Z" />
          <path d="M8.5 9.2c.5 0 1 .2 1.3.5L8.5 11 7.2 9.7c.3-.3.8-.5 1.3-.5Z" />
        </svg>
        {/* Battery */}
        <svg width="27" height="13" viewBox="0 0 27 13">
          <rect x="0.5" y="0.5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" strokeOpacity="0.35" />
          <rect x="2" y="2" width="18" height="9" rx="2.5" fill="currentColor" />
          <path d="M25 4.3v4.4c.9-.3 1.5-1.2 1.5-2.2s-.6-1.9-1.5-2.2Z" fill="currentColor" fillOpacity="0.4" />
        </svg>
      </span>
    </div>
  );
}

function Screen() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#faf7f2] text-[#343536]" style={{ fontFamily: "'Inter Variable', system-ui, sans-serif" }}>
      <StatusBar />

      {/* App header */}
      <div className="absolute inset-x-0 top-[54px] flex h-[56px] items-center justify-between border-b border-[#e6dfd4]/80 px-[18px]">
        <Logo className="scale-[0.95] origin-left" />
        <div className="flex items-center gap-2">
          <span className="inline-flex h-[38px] w-[38px] items-center justify-center text-[#4b6648]">
            <ShieldCheck className="h-[20px] w-[20px]" />
          </span>
          <span className="inline-flex h-[38px] items-center gap-1.5 rounded-full bg-[#344c43] pr-4 pl-3 text-[15px] font-medium text-white">
            <Plus className="h-[17px] w-[17px]" /> Log
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="absolute inset-x-0 top-[110px] bottom-[84px] overflow-hidden px-[18px] pt-[20px]">
        <p className="text-[14px] text-[#5c5e5c]">Saturday 28 November</p>
        <p className="mt-1 font-serif text-[36px] leading-[1.05] tracking-tight">Good morning, Maya.</p>
        <p className="mt-2 font-serif text-[18px] text-[#343536] italic">Your body, your rhythm.</p>

        <div className="mt-[18px] rounded-[20px] border border-[#e6dfd4]/70 bg-white p-[16px] shadow-[0_1px_2px_rgb(52_53_54/0.04),0_4px_16px_-4px_rgb(52_53_54/0.06)]">
          <div className="flex items-center gap-[14px]">
            <div className="shrink-0">
              <CycleRing length={29} period={5} day={13} current="follicular" showFertile={false} size={150} compact />
            </div>
            <div className="min-w-0">
              <div className="flex gap-1.5">
                <span className="rounded-full bg-[#f2dfdd] px-2 py-0.5 text-[11px] font-medium text-[#8b4b54]">Cycle</span>
                <span className="rounded-full bg-[#f4efe7] px-2 py-0.5 text-[11px] font-medium text-[#5c5e5c]">Follicular</span>
              </div>
              <p className="mt-2 font-serif text-[22px] leading-[1.12]">Next period in 17 days</p>
              <p className="mt-1.5 text-[12.5px] leading-snug text-[#5c5e5c]">Estimated · Tue 15 Dec</p>
            </div>
          </div>
        </div>

        <div className="mt-[14px] rounded-[20px] border border-[#e6dfd4]/70 bg-white p-[16px] shadow-[0_1px_2px_rgb(52_53_54/0.04),0_4px_16px_-4px_rgb(52_53_54/0.06)]">
          <p className="text-[11px] font-semibold tracking-[0.08em] text-[#6f716e] uppercase">Daily check-in</p>
          <p className="mt-1 text-[17px] font-semibold">How are you, really?</p>
          <div className="mt-3 grid grid-cols-5 gap-[6px]">
            {(["great", "good", "okay", "low", "struggling"] as const).map((m, i) => (
              <div key={m} className={cn("flex flex-col items-center gap-1 rounded-[14px] py-[9px]", i === 1 ? "bg-[#e3ebe4] ring-1 ring-[#344c43]" : "bg-[#f4efe7]")}>
                <MoodFace mood={m} size={30} />
                <span className="text-[10.5px] text-[#5c5e5c] capitalize">{m}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-[14px] grid grid-cols-2 gap-[10px]">
          <div className="rounded-[18px] bg-[#eaf0e8] p-[14px]">
            <Wind className="h-[18px] w-[18px] text-[#4b6648]" />
            <p className="mt-2 text-[11px] text-[#6f716e]">Breathing · 2 min</p>
            <p className="text-[14px] leading-tight font-semibold">Breathing reset</p>
          </div>
          <div className="rounded-[18px] bg-[#f8ecea] p-[14px]">
            <Droplets className="h-[18px] w-[18px] text-[#8b4b54]" />
            <p className="mt-2 text-[11px] text-[#6f716e]">Quick log</p>
            <p className="text-[14px] leading-tight font-semibold">Log period</p>
          </div>
        </div>

        <div className="mt-[14px] flex items-center gap-3 rounded-[18px] border border-[#e6dfd4]/70 bg-white px-[14px] py-[12px]">
          <span className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[12px] bg-[#efecf6] text-[#5c5280]">
            <Stethoscope className="h-[18px] w-[18px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-semibold">GP check-in</span>
            <span className="block text-[12px] text-[#5c5e5c]">10:20 · 2 questions ready</span>
          </span>
          <span className="text-[12px] font-semibold">Mon 7 Dec</span>
        </div>
      </div>

      {/* Tab bar + home indicator */}
      <div className="absolute inset-x-0 bottom-0 h-[84px] border-t border-[#e6dfd4]/80 bg-white/95">
        <div className="grid grid-cols-5 pt-[8px]">
          {[
            { I: Home, l: "Home", on: true },
            { I: Heart, l: "Health" },
            { I: NotebookPen, l: "Journal" },
            { I: ChartNoAxesCombined, l: "Insights" },
            { I: CircleUserRound, l: "Profile" },
          ].map(({ I, l, on }) => (
            <span key={l} className={cn("flex flex-col items-center gap-[3px] text-[10.5px] font-medium", on ? "text-[#344c43]" : "text-[#8a8c89]")}>
              <span className={cn("inline-flex h-[28px] w-[52px] items-center justify-center rounded-full", on && "bg-[#e3ebe4]")}>
                <I className="h-[20px] w-[20px]" strokeWidth={on ? 2.2 : 1.8} />
              </span>
              {l}
            </span>
          ))}
        </div>
        <span className="absolute bottom-[8px] left-1/2 h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-[#1c1c1e]" />
      </div>

      {/* Dynamic Island */}
      <div className="absolute top-[11px] left-1/2 z-30 h-[36px] w-[122px] -translate-x-1/2 rounded-full bg-black">
        <span className="absolute top-1/2 right-[13px] h-[11px] w-[11px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#3a4a6b_0%,#121726_55%,#05060a_100%)]" />
      </div>

      {/* Subtle display glare */}
      <div className="pointer-events-none absolute inset-0 z-40 bg-[linear-gradient(115deg,rgba(255,255,255,0.18)_0%,rgba(255,255,255,0)_32%)]" />
    </div>
  );
}

export function PhonePreview({ className, scale = 0.7 }: { className?: string; scale?: number }) {
  const outerW = W + 2 * (BEZEL + FRAME);
  const outerH = H + 2 * (BEZEL + FRAME);
  const metal = "linear-gradient(140deg,#c9cbcd 0%,#7d8084 18%,#e4e5e6 38%,#8f9296 55%,#5c5f63 78%,#b9bbbe 100%)";
  return (
    <div aria-hidden className={cn("relative", className)} style={{ width: outerW * scale, height: outerH * scale }}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ width: outerW, height: outerH, transform: `scale(${scale})` }}>
        {/* Side buttons: action + volume (left), side button + camera control (right) */}
        {[
          { side: "left", top: 172, h: 34 },
          { side: "left", top: 232, h: 64 },
          { side: "left", top: 308, h: 64 },
          { side: "right", top: 262, h: 104 },
          { side: "right", top: 470, h: 58, recessed: true },
        ].map((b, i) => (
          <span
            key={i}
            className="absolute w-[5px]"
            style={{
              top: b.top,
              height: b.h,
              [b.side]: -3,
              borderRadius: b.side === "left" ? "3px 0 0 3px" : "0 3px 3px 0",
              background: b.recessed ? "linear-gradient(90deg,#6d7074,#a9acaf,#6d7074)" : metal,
              boxShadow: "inset 0 0 1px rgba(0,0,0,0.5)",
            }}
          />
        ))}
        {/* Titanium frame */}
        <div className="absolute inset-0 rounded-[70px] p-[4px]" style={{ background: metal, boxShadow: "0 50px 90px -30px rgba(31,42,38,0.45), 0 18px 36px -18px rgba(31,42,38,0.35), inset 0 0 1px rgba(255,255,255,0.6)" }}>
          {/* Black bezel */}
          <div className="h-full w-full rounded-[66px] bg-[#0b0b0c] p-[11px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
            {/* Display */}
            <div className="h-full w-full overflow-hidden rounded-[55px]">
              <Screen />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
