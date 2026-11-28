"use client";

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Download, Lock, NotebookPen, Plus, Search, Sparkles, Trash2, X } from "lucide-react";
import type { JournalEntry, Mood } from "@/types";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, ConfirmDialog } from "@/components/ui/dialog";
import { Field, Input, Textarea } from "@/components/ui/field";
import { ChipGroup, MoodFace } from "@/components/ui/controls";
import { Badge, EmptyState } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { useSymptomOptions } from "@/components/dashboard/log-symptoms";
import { exportJournal } from "@/services/export";
import { MOODS, moodLabel } from "@/lib/constants";
import { cn, fmtDay, fromDayKey, todayKey, uid } from "@/lib/utils";

const PROMPTS = [
  "What felt different about your day?",
  "What helped you feel more comfortable today?",
  "What would you like to remember about today?",
  "What drained your energy, and what restored it?",
  "What is your body asking for right now?",
  "Who or what are you grateful for today?",
];
const TOPICS = ["Feelings", "Physical symptoms", "Sleep", "Stress", "Relationships", "Health", "Daily life"];

function Editor({ open, onClose, entry, prompt }: { open: boolean; onClose: () => void; entry?: JournalEntry; prompt?: string }) {
  const { upsert, remove } = useWellness();
  const toast = useToast();
  const symptomOptions = useSymptomOptions();
  const [date, setDate] = useState(todayKey());
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [moods, setMoods] = useState<Mood[]>([]);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [err, setErr] = useState<string>();
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErr(undefined);
    setDate(entry?.date ?? todayKey());
    setTitle(entry?.title ?? "");
    setBody(entry?.body ?? "");
    setMoods(entry?.moodTags ?? []);
    setSymptoms(entry?.symptomTags ?? []);
    setTopics(entry?.topics ?? []);
  }, [open, entry]);

  const activePrompt = entry?.prompt ?? prompt;
  const save = () => {
    if (!body.trim()) return setErr("Write something first — even a single sentence.");
    const now = new Date().toISOString();
    upsert("journal", { id: entry?.id ?? uid("jr"), date, title: title.trim() || undefined, body: body.trim(), moodTags: moods, symptomTags: symptoms, topics, prompt: activePrompt, createdAt: entry?.createdAt ?? now, updatedAt: now });
    toast(entry ? "Entry updated" : "Entry saved");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={entry ? "Edit entry" : "New entry"}
      description={
        <span className="inline-flex items-center gap-1.5">
          <Lock aria-hidden className="h-3.5 w-3.5" /> Private. Only you can see this.
        </span>
      }
      footer={
        <>
          {entry && (
            <Button variant="outline-danger" className="mr-auto" onClick={() => setConfirm(true)}>
              Delete
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Save entry</Button>
        </>
      }
    >
      <div className="space-y-5">
        {activePrompt && <p className="rounded-2xl bg-tint-lavender px-4 py-3 font-serif text-lg text-ink italic">{activePrompt}</p>}
        <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
          <Field label="Title" optional>
            {(p) => <Input value={title} onChange={(e) => setTitle(e.target.value)} {...p} />}
          </Field>
          <Field label="Date">{(p) => <Input type="date" max={todayKey()} value={date} onChange={(e) => setDate(e.target.value)} {...p} />}</Field>
        </div>
        <Field label="Entry" error={err}>
          {(p) => <Textarea data-autofocus value={body} onChange={(e) => setBody(e.target.value)} className="min-h-48 font-[inherit] text-base" placeholder="Write freely. There's no wrong way to do this." {...p} />}
        </Field>
        <fieldset>
          <legend className="mb-3 text-[0.9375rem] font-medium text-ink">Mood</legend>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => {
              const on = moods.includes(m.id);
              return (
                <button key={m.id} type="button" aria-pressed={on} onClick={() => setMoods(on ? moods.filter((x) => x !== m.id) : [...moods, m.id])} className={cn("inline-flex h-10 items-center gap-2 rounded-full border pr-3.5 pl-1.5 text-sm", on ? "border-primary bg-primary-soft text-ink" : "border-line-strong text-ink-muted")}>
                  <MoodFace mood={m.id} size={26} /> {m.label}
                </button>
              );
            })}
          </div>
        </fieldset>
        <ChipGroup label="Symptoms" options={symptomOptions.slice(0, 10)} value={symptoms} onChange={setSymptoms} allowCustom />
        <ChipGroup label="Topics" options={TOPICS} value={topics} onChange={setTopics} allowCustom />
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        danger
        title="Delete this entry?"
        confirmLabel="Delete entry"
        onConfirm={() => {
          if (entry) remove("journal", entry.id);
          toast("Entry deleted");
          onClose();
        }}
      >
        This can&apos;t be undone.
      </ConfirmDialog>
    </Dialog>
  );
}

export default function JournalPage() {
  const { state, update } = useWellness();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [mood, setMood] = useState<Mood | "">("");
  const [tag, setTag] = useState("");
  const [editor, setEditor] = useState<{ entry?: JournalEntry; prompt?: string } | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);

  const allTags = useMemo(() => [...new Set(state.journal.flatMap((j) => [...j.symptomTags, ...j.topics]))].sort(), [state.journal]);
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return [...state.journal]
      .filter((j) => (!term || `${j.title ?? ""} ${j.body} ${j.symptomTags.join(" ")} ${j.topics.join(" ")}`.toLowerCase().includes(term)) && (!from || j.date >= from) && (!to || j.date <= to) && (!mood || j.moodTags.includes(mood)) && (!tag || j.symptomTags.includes(tag) || j.topics.includes(tag)))
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [state.journal, q, from, to, mood, tag]);

  const groups = useMemo(() => {
    const m = new Map<string, JournalEntry[]>();
    filtered.forEach((j) => {
      const k = format(fromDayKey(j.date), "MMMM yyyy");
      m.set(k, [...(m.get(k) ?? []), j]);
    });
    return [...m.entries()];
  }, [filtered]);

  const hasFilters = q || from || to || mood || tag;

  return (
    <div>
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            <Lock aria-hidden className="h-3.5 w-3.5" /> Private journal
          </span>
        }
        title="Journal"
        description="A quiet place for whatever today held. Only you can see it."
        actions={
          <>
            <Button icon={<Plus aria-hidden className="h-4 w-4" />} onClick={() => setEditor({})}>
              New entry
            </Button>
            <Button variant="secondary" icon={<Download aria-hidden className="h-4 w-4" />} disabled={!state.journal.length} onClick={() => exportJournal(filtered.length ? filtered : state.journal)}>
              Export
            </Button>
          </>
        }
      />

      <section aria-labelledby="prompts" className="mb-6 rounded-card bg-tint-lavender p-5">
        <h2 id="prompts" className="flex items-center gap-2 text-sm font-semibold text-lavender-ink">
          <Sparkles aria-hidden className="h-4 w-4" /> Need a prompt?
        </h2>
        <ul className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
          {PROMPTS.map((p) => (
            <li key={p} className="shrink-0">
              <button onClick={() => setEditor({ prompt: p })} className="rounded-2xl bg-surface px-4 py-3 text-left font-serif text-[1.05rem] text-ink shadow-soft hover:shadow-lift">
                {p}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside aria-label="Search and filter" className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <label htmlFor="jq" className="sr-only">
              Search journal
            </label>
            <Input id="jq" type="search" placeholder="Search entries" value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="From">{(p) => <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} {...p} />}</Field>
            <Field label="To">{(p) => <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} {...p} />}</Field>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-ink">Mood</legend>
            <div className="flex flex-wrap gap-1.5">
              {MOODS.map((m) => (
                <button key={m.id} aria-pressed={mood === m.id} onClick={() => setMood(mood === m.id ? "" : m.id)} className={cn("rounded-full p-1 transition-colors", mood === m.id ? "bg-primary-soft ring-2 ring-primary" : "hover:bg-surface-2")} aria-label={m.label}>
                  <MoodFace mood={m.id} size={30} />
                </button>
              ))}
            </div>
          </fieldset>
          {allTags.length > 0 && (
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-ink">Tags</legend>
              <div className="flex flex-wrap gap-1.5">
                {allTags.map((t) => (
                  <button key={t} aria-pressed={tag === t} onClick={() => setTag(tag === t ? "" : t)} className={cn("rounded-full border px-3 py-1 text-xs", tag === t ? "border-primary bg-primary text-on-primary" : "border-line-strong text-ink-muted hover:text-ink")}>
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              icon={<X aria-hidden className="h-4 w-4" />}
              onClick={() => {
                setQ("");
                setFrom("");
                setTo("");
                setMood("");
                setTag("");
              }}
            >
              Clear filters
            </Button>
          )}
          <div className="border-t border-line pt-4">
            <Button variant="outline-danger" size="sm" disabled={!state.journal.length} icon={<Trash2 aria-hidden className="h-4 w-4" />} onClick={() => setConfirmAll(true)}>
              Delete all entries
            </Button>
          </div>
        </aside>

        <div>
          <p className="mb-4 text-sm text-ink-muted" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "entry" : "entries"}
            {hasFilters ? " match your filters" : ""}
          </p>
          {groups.length === 0 ? (
            <EmptyState icon={NotebookPen} title={hasFilters ? "No entries match" : "Your journal is empty"} action={!hasFilters && <Button onClick={() => setEditor({})}>Write your first entry</Button>}>
              {hasFilters ? "Try a different search or clear the filters." : "Start with a sentence about today. Prompts above can help."}
            </EmptyState>
          ) : (
            <div className="space-y-8">
              {groups.map(([month, entries]) => (
                <section key={month} aria-label={month}>
                  <h2 className="mb-3 text-xs font-semibold tracking-[0.1em] text-ink-subtle uppercase">{month}</h2>
                  <ul className="space-y-3">
                    {entries.map((j) => (
                      <li key={j.id}>
                        <Card as="article" padded={false} className="transition-shadow hover:shadow-lift">
                          <button onClick={() => setEditor({ entry: j })} className="flex w-full gap-4 p-5 text-left">
                            <div className="w-12 shrink-0 text-center">
                              <p className="text-xs text-ink-subtle uppercase">{fmtDay(j.date, "EEE")}</p>
                              <p className="font-serif text-3xl leading-none text-ink">{fmtDay(j.date, "d")}</p>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-3">
                                <h3 className="font-semibold text-ink">{j.title ?? (j.prompt ? <span className="font-serif text-lg font-normal italic">{j.prompt}</span> : "Untitled")}</h3>
                                {j.moodTags[0] && <MoodFace mood={j.moodTags[0]} size={28} className="shrink-0" />}
                              </div>
                              <p className="mt-1 line-clamp-3 text-[0.9375rem] leading-relaxed text-ink-muted">{j.body}</p>
                              {(j.symptomTags.length > 0 || j.topics.length > 0 || j.moodTags.length > 0) && (
                                <ul className="mt-3 flex flex-wrap gap-1.5">
                                  {j.moodTags.map((m) => (
                                    <li key={m}>
                                      <Badge tone="lavender">{moodLabel(m)}</Badge>
                                    </li>
                                  ))}
                                  {j.symptomTags.map((s) => (
                                    <li key={s}>
                                      <Badge tone="sage">{s}</Badge>
                                    </li>
                                  ))}
                                  {j.topics.map((s) => (
                                    <li key={s}>
                                      <Badge tone="neutral">{s}</Badge>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </button>
                        </Card>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>

      <Editor open={!!editor} onClose={() => setEditor(null)} entry={editor?.entry} prompt={editor?.prompt} />
      <ConfirmDialog
        open={confirmAll}
        onClose={() => setConfirmAll(false)}
        danger
        title="Delete all journal entries?"
        confirmLabel="Delete everything"
        onConfirm={() => {
          update((s) => ({ ...s, journal: [] }));
          toast("All journal entries deleted");
        }}
      >
        This permanently removes {state.journal.length} entries. Consider exporting first.
      </ConfirmDialog>
    </div>
  );
}
