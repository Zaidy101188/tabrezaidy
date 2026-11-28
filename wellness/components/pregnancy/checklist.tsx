"use client";

import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { Tabs } from "@/components/ui/tabs";
import { ProgressBar } from "@/components/ui/controls";
import { cn, uid } from "@/lib/utils";

/** Customisable, non-prescriptive checklist grouped by trimester. */
export function PregnancyChecklist({ current }: { current: 1 | 2 | 3 }) {
  const { state, update } = useWellness();
  const [tab, setTab] = useState<"1" | "2" | "3">(String(current) as "1");
  const [text, setText] = useState("");
  const tri = Number(tab) as 1 | 2 | 3;
  const items = state.pregnancyChecklist.filter((c) => c.trimester === tri);
  const groups = [...new Set(items.map((i) => i.group))];
  const done = items.filter((i) => i.done).length;

  const setItems = (fn: (l: typeof state.pregnancyChecklist) => typeof state.pregnancyChecklist) => update((s) => ({ ...s, pregnancyChecklist: fn(s.pregnancyChecklist) }));

  return (
    <div>
      <Tabs
        label="Trimester"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "1", label: "First" },
          { id: "2", label: "Second" },
          { id: "3", label: "Third" },
        ]}
      />
      <ProgressBar className="mt-4" value={items.length ? done / items.length : 0} label={`${done} of ${items.length} done`} showValue color="var(--sand-ink)" />
      <p className="mt-2 text-xs text-ink-subtle">Suggestions only — add, remove or ignore anything.</p>
      <div className="mt-4 space-y-5">
        {groups.map((g) => (
          <div key={g}>
            <p className="mb-1.5 text-xs font-semibold tracking-[0.08em] text-ink-subtle uppercase">{g}</p>
            <ul className="space-y-1">
              {items
                .filter((i) => i.group === g)
                .map((i) => (
                  <li key={i.id} className="group flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-surface-2">
                    <button
                      role="checkbox"
                      aria-checked={i.done}
                      onClick={() => setItems((l) => l.map((x) => (x.id === i.id ? { ...x, done: !x.done } : x)))}
                      className="flex flex-1 items-center gap-3 text-left"
                    >
                      <span aria-hidden className={cn("inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors", i.done ? "border-sand-ink bg-sand-ink text-surface" : "border-line-strong")}>
                        {i.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                      <span className={cn("text-[0.9375rem]", i.done ? "text-ink-subtle line-through" : "text-ink")}>{i.label}</span>
                    </button>
                    <button aria-label={`Remove "${i.label}"`} onClick={() => setItems((l) => l.filter((x) => x.id !== i.id))} className="rounded-full p-1.5 text-ink-subtle opacity-0 group-hover:opacity-100 hover:text-error focus:opacity-100">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          setItems((l) => [...l, { id: uid("chk"), label: text.trim(), done: false, trimester: tri, group: "My items" }]);
          setText("");
        }}
      >
        <label htmlFor="new-item" className="sr-only">
          Add your own item
        </label>
        <input id="new-item" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add your own item" className="h-10 flex-1 rounded-full border border-line-strong bg-surface px-4 text-sm focus:border-primary focus:outline-none" />
        <button type="submit" aria-label="Add item" className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-on-primary">
          <Plus className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
