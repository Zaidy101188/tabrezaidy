"use client";

import Link from "next/link";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { CheckInForm } from "@/components/dashboard/check-in-form";
import { MoodFace } from "@/components/ui/controls";
import { moodLabel } from "@/lib/constants";
import { relativeDay } from "@/lib/utils";

export default function CheckInPage() {
  const { state } = useWellness();
  const recent = [...state.checkIns].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  return (
    <div>
      <PageHeader eyebrow="Daily check-in" title="How are you today?" description="No streaks, no scores. Log what feels useful — skip the rest." />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CheckInForm />
        </Card>
        <aside className="space-y-6">
          <Card tone="sunken">
            <CardHeader title="Recent check-ins" level={2} />
            {recent.length ? (
              <ul className="space-y-2">
                {recent.map((c) => (
                  <li key={c.id} className="flex items-center gap-3">
                    {c.mood ? <MoodFace mood={c.mood} size={30} /> : <span className="h-[30px] w-[30px] rounded-full bg-surface-3" aria-hidden />}
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="font-medium text-ink">{relativeDay(c.date)}</p>
                      <p className="truncate text-ink-muted">{[c.mood && moodLabel(c.mood), c.energy && `energy ${c.energy}/5`, c.symptoms.length ? c.symptoms.join(", ") : null].filter(Boolean).join(" · ")}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-muted">Your check-ins will appear here.</p>
            )}
            <Link href="/app/insights" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
              See trends
            </Link>
          </Card>
          <Card tone="lavender">
            <p className="font-semibold text-ink">Want to change what&apos;s asked?</p>
            <p className="mt-1 text-sm text-ink-muted">Choose which areas appear in your check-in from tracking preferences.</p>
            <Link href="/app/settings#tracking" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
              Tracking preferences
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  );
}
