"use client";

import { useEffect, useState } from "react";
import { Droplet } from "lucide-react";
import type { Flow, PeriodLog } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Input, Segmented, Textarea, Checkbox } from "@/components/ui/field";
import { useWellness } from "@/hooks/useWellness";
import { useToast } from "@/components/ui/toast";
import { FLOWS } from "@/lib/constants";
import { daysBetween, shiftDay, todayKey, uid } from "@/lib/utils";

export function FlowDrops({ flow, className }: { flow?: Flow; className?: string }) {
  const n = FLOWS.find((f) => f.id === flow)?.drops ?? 0;
  return (
    <span className={className} aria-label={flow ? `${flow} flow` : undefined}>
      {flow === "spotting" ? (
        <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-rose" />
      ) : (
        Array.from({ length: n }).map((_, i) => <Droplet key={i} aria-hidden className="inline h-3 w-3 fill-rose text-rose" />)
      )}
    </span>
  );
}

export function LogPeriodDialog({ open, onClose, period, defaultDate }: { open: boolean; onClose: () => void; period?: PeriodLog; defaultDate?: string }) {
  const { upsert, remove } = useWellness();
  const toast = useToast();
  const [start, setStart] = useState(todayKey());
  const [end, setEnd] = useState<string>("");
  const [ongoing, setOngoing] = useState(true);
  const [flow, setFlow] = useState<Flow>("medium");
  const [spotting, setSpotting] = useState(false);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!open) return;
    setError(undefined);
    if (period) {
      setStart(period.start);
      setEnd(period.end ?? "");
      setOngoing(!period.end);
      const flows = Object.values(period.flow);
      setFlow((flows.find((f) => f !== "spotting") as Flow) ?? "medium");
      setSpotting(flows.includes("spotting"));
      setNotes(period.notes ?? "");
    } else {
      setStart(defaultDate ?? todayKey());
      setEnd("");
      setOngoing(true);
      setFlow("medium");
      setSpotting(false);
      setNotes("");
    }
  }, [open, period, defaultDate]);

  const save = () => {
    if (!start) return setError("Please choose a start date.");
    if (start > todayKey()) return setError("The start date can't be in the future.");
    const last = ongoing ? (start < todayKey() ? todayKey() : start) : end || start;
    if (!ongoing && end && end < start) return setError("The end date needs to be on or after the start date.");
    if (daysBetween(start, last) > 14) return setError("That's longer than 14 days. If bleeding lasts this long, please speak to a healthcare professional.");
    const map: PeriodLog["flow"] = {};
    const len = daysBetween(start, last) + 1;
    for (let i = 0; i < len; i++) {
      const k = shiftDay(start, i);
      map[k] = spotting && i === len - 1 && len > 1 ? "spotting" : flow;
    }
    upsert("periods", { id: period?.id ?? uid("per"), start, end: ongoing ? undefined : last, flow: map, notes: notes || undefined });
    toast(period ? "Period updated" : "Period logged");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={period ? "Edit period" : "Log period"}
      description="Only the start date is needed — add the rest if it's useful to you."
      footer={
        <>
          {period && (
            <Button
              variant="outline-danger"
              className="mr-auto"
              onClick={() => {
                remove("periods", period.id);
                toast("Period removed");
                onClose();
              }}
            >
              Delete
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Save</Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start date" error={error}>
            {(p) => <Input type="date" max={todayKey()} value={start} onChange={(e) => setStart(e.target.value)} {...p} />}
          </Field>
          <Field label="End date" optional>
            {(p) => <Input type="date" min={start} max={todayKey()} value={end} disabled={ongoing} onChange={(e) => setEnd(e.target.value)} {...p} />}
          </Field>
        </div>
        <Checkbox checked={ongoing} onChange={setOngoing} label="My period is still going" />
        <div>
          <p className="mb-2 text-[0.9375rem] font-medium text-ink">Flow</p>
          <Segmented
            label="Flow intensity"
            value={flow}
            onChange={setFlow}
            options={FLOWS.filter((f) => f.id !== "spotting").map((f) => ({
              value: f.id,
              label: (
                <span className="inline-flex items-center gap-1.5">
                  {f.label}
                  <FlowDrops flow={f.id} />
                </span>
              ),
            }))}
          />
        </div>
        <Checkbox checked={spotting} onChange={setSpotting} label="Spotting at the end" description="Light bleeding or brown discharge on the last day" />
        <Field label="Notes" optional>
          {(p) => <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything you'd like to remember" {...p} />}
        </Field>
      </div>
    </Dialog>
  );
}
