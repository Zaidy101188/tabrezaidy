"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const IN = 4;
const OUT = 6;
const CYCLE = IN + OUT;

/** Guided 4-in / 6-out breathing. Text cues make it usable without motion. */
export function BreathingDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!open) {
      setRunning(false);
      setElapsed(0);
    }
  }, [open]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const pos = elapsed % CYCLE;
  const phase = pos < IN ? "in" : "out";
  const count = phase === "in" ? IN - pos : CYCLE - pos;
  const rounds = Math.floor(elapsed / CYCLE);
  const scale = running ? (phase === "in" ? 1 : 0.62) : 0.75;
  const dur = phase === "in" ? IN : OUT;

  return (
    <Dialog open={open} onClose={onClose} title="Breathing reset" description="In for 4, out for 6. Stop any time." size="sm">
      <div className="flex flex-col items-center py-4">
        <div className="relative flex h-60 w-60 items-center justify-center">
          <div aria-hidden className="absolute inset-0 rounded-full bg-tint-sage" />
          <div aria-hidden className="absolute inset-6 rounded-full bg-sage/70" style={{ transform: `scale(${scale})`, transition: `transform ${running ? dur : 0.4}s ease-in-out` }} />
          <div className="relative text-center" aria-live="polite">
            <p className="font-serif text-3xl text-ink">{running ? (phase === "in" ? "Breathe in" : "Breathe out") : elapsed ? "Paused" : "Ready"}</p>
            {running && (
              <p className="mt-1 text-lg text-ink-muted tabular-nums" aria-hidden>
                {count}
              </p>
            )}
          </div>
        </div>
        <p className="mt-4 text-sm text-ink-muted">{rounds > 0 ? `${rounds} round${rounds > 1 ? "s" : ""} complete` : "About 2 minutes is plenty"}</p>
        <Button className="mt-5" onClick={() => setRunning((r) => !r)} icon={running ? <Pause aria-hidden className="h-4 w-4" /> : <Play aria-hidden className="h-4 w-4" />}>
          {running ? "Pause" : elapsed ? "Resume" : "Start"}
        </Button>
      </div>
    </Dialog>
  );
}
