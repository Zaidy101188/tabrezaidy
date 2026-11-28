"use client";

import { useEffect, useState } from "react";
import { Footprints, Square } from "lucide-react";
import { formatDistanceStrict } from "date-fns";
import { useWellness } from "@/hooks/useWellness";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { fmtDay, uid } from "@/lib/utils";

export function KickCounter() {
  const { state, upsert } = useWellness();
  const toast = useToast();
  const active = state.kickSessions.find((k) => !k.endedAt);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);

  const elapsed = active ? Math.max(0, Math.floor((now - new Date(active.startedAt).getTime()) / 1000)) : 0;
  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");
  const history = state.kickSessions.filter((k) => k.endedAt).sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, 5);

  return (
    <div className="space-y-5">
      <Notice tone="caution" title="Movements slowed down, stopped or changed?">
        Contact your maternity unit or midwife straight away, day or night. Don&apos;t wait until the next day, and don&apos;t use this counter to reassure yourself. Always follow the advice of your healthcare professional about monitoring movements.
      </Notice>
      <div className="flex flex-col items-center rounded-card bg-tint-sand p-6 text-center">
        {active ? (
          <>
            <p className="text-sm text-ink-muted">Session running · {mm}:{ss}</p>
            <button
              onClick={() => upsert("kickSessions", { ...active, count: active.count + 1 })}
              className="mt-4 flex h-40 w-40 flex-col items-center justify-center rounded-full bg-surface shadow-lift transition-transform active:scale-95"
              aria-label={`Record a movement. ${active.count} recorded so far.`}
            >
              <span className="font-serif text-6xl leading-none text-ink tabular-nums" aria-live="polite">
                {active.count}
              </span>
              <span className="mt-1 text-sm text-ink-muted">Tap for a movement</span>
            </button>
            <Button
              className="mt-5"
              variant="secondary"
              icon={<Square aria-hidden className="h-4 w-4" />}
              onClick={() => {
                upsert("kickSessions", { ...active, endedAt: new Date().toISOString() });
                toast(`Session saved: ${active.count} movements in ${mm}:${ss}`);
              }}
            >
              End session
            </Button>
          </>
        ) : (
          <>
            <Footprints aria-hidden className="h-8 w-8 text-sand-ink" />
            <p className="mt-3 max-w-sm text-sm text-ink-muted">An optional way to notice your baby&apos;s usual pattern. There&apos;s no target number — what matters is what&apos;s normal for your baby.</p>
            <Button className="mt-4" onClick={() => upsert("kickSessions", { id: uid("kick"), startedAt: new Date().toISOString(), count: 0 })}>
              Start a session
            </Button>
          </>
        )}
      </div>
      {history.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-ink">Recent sessions</p>
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {history.map((k) => (
              <li key={k.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <span className="text-ink">{fmtDay(k.startedAt.slice(0, 10), "EEE d MMM")}</span>
                <span className="text-ink-muted">
                  {k.count} movements · {formatDistanceStrict(new Date(k.endedAt!), new Date(k.startedAt))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
