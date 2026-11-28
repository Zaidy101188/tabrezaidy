"use client";

import { useMemo, useState } from "react";
import { startOfMonth } from "date-fns";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/field";
import { MonthCalendar, CalendarLegend } from "@/components/cycle/month-calendar";
import { DayDetails } from "@/components/cycle/day-details";
import { EstimateNote } from "@/components/dashboard/overviews";
import { buildMarkers, summarizeCycle } from "@/lib/cycle";
import { todayKey } from "@/lib/utils";

export default function CalendarPage() {
  const { state } = useWellness();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState(todayKey());
  const fertilityJourney = state.journeys.includes("fertility") || state.journeys.includes("ttc");
  const [showFertile, setShowFertile] = useState(fertilityJourney);
  const summary = useMemo(() => summarizeCycle(state.periods, state.profile), [state.periods, state.profile]);
  const markers = useMemo(() => buildMarkers(state.periods, summary), [state.periods, summary]);

  return (
    <div>
      <PageHeader eyebrow="Cycle" title="Calendar" description="Your logged periods, check-ins and estimated phases in one view. Select a day to see or add details." />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <MonthCalendar month={month} onMonthChange={setMonth} markers={markers} checkIns={state.checkIns} selected={selected} onSelect={setSelected} showFertile={showFertile} weekStartsOn={state.units.firstDayOfWeek} />
          <div className="mt-6 border-t border-line pt-4">
            <CalendarLegend showFertile={showFertile} />
          </div>
        </Card>
        <div className="space-y-4">
          <Card>
            <DayDetails day={selected} marker={markers.get(selected)} showFertile={showFertile} />
          </Card>
          <Card tone="sunken" className="space-y-1">
            <Switch checked={showFertile} onChange={setShowFertile} label="Show estimated fertile window" description="Optional. Hidden by default unless fertility is part of your journey." />
            <EstimateNote />
          </Card>
        </div>
      </div>
    </div>
  );
}
