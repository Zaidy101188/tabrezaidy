"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, FlaskConical, LifeBuoy, MessageSquare, Plus, ShieldCheck, Sparkles, Trash2, Stethoscope } from "lucide-react";
import type { ChatMessage, Conversation } from "@/types";
import { useWellness } from "@/hooks/useWellness";
import { useAppUI } from "@/components/layout/ui-context";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/field";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { EMERGENCY_TEXT, SUGGESTED_PROMPTS, makeMessage, respond, screenForEmergency } from "@/services/assistant";
import { cn, uid } from "@/lib/utils";
import { format } from "date-fns";

function Bubble({ m }: { m: ChatMessage }) {
  if (m.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-3xl rounded-br-lg bg-primary px-4 py-3 text-[0.9375rem] whitespace-pre-wrap text-on-primary">{m.text}</p>
      </div>
    );
  }
  const emergency = m.kind === "emergency";
  return (
    <div className="flex gap-3">
      <span aria-hidden className={cn("mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full", emergency ? "bg-caution-bg text-caution" : "bg-tint-sage text-sage-ink")}>
        {emergency ? <LifeBuoy className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
      </span>
      <div className={cn("max-w-[85%] rounded-3xl rounded-tl-lg px-4 py-3", emergency ? "border-2 border-caution bg-caution-bg" : m.kind === "boundary" ? "bg-tint-lavender" : "bg-surface shadow-soft")}>
        {emergency && <p className="mb-1 font-semibold text-caution">Please get help now</p>}
        <p className="text-[0.9375rem] leading-relaxed whitespace-pre-wrap text-ink">{m.text}</p>
        {m.links && m.links.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {m.links.map((l) => (
              <li key={l.href + l.label}>
                <Link href={l.href} className="inline-flex items-center rounded-full border border-line-strong bg-surface px-3 py-1.5 text-sm font-medium text-primary hover:border-primary">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function AssistantPage() {
  const { state, update } = useWellness();
  const ui = useAppUI();
  const toast = useToast();
  const keep = state.privacy.assistantHistory;
  const [activeId, setActiveId] = useState<string | undefined>(() => (keep ? state.conversations[0]?.id : undefined));
  const [ephemeral, setEphemeral] = useState<Conversation | undefined>();
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [histOpen, setHistOpen] = useState(false);
  const [confirm, setConfirm] = useState<string | "all" | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const convo = keep ? state.conversations.find((c) => c.id === activeId) : ephemeral;
  const liveEmergency = useMemo(() => screenForEmergency(input), [input]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [convo?.messages.length, thinking]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const append = (id: string, msgs: ChatMessage[], title?: string) => {
    if (keep) {
      update((s) => {
        const exists = s.conversations.some((c) => c.id === id);
        const conversations = exists
          ? s.conversations.map((c) => (c.id === id ? { ...c, messages: [...c.messages, ...msgs] } : c))
          : [{ id, title: title ?? "New conversation", createdAt: new Date().toISOString(), messages: msgs }, ...s.conversations];
        return { ...s, conversations };
      });
    } else {
      setEphemeral((c) => (c && c.id === id ? { ...c, messages: [...c.messages, ...msgs] } : { id, title: title ?? "Conversation", createdAt: new Date().toISOString(), messages: msgs }));
    }
  };

  const send = (text: string) => {
    const t = text.trim();
    if (!t || thinking) return;
    const id = convo?.id ?? uid("conv");
    if (!convo) setActiveId(id);
    append(id, [makeMessage("user", t)], t.length > 48 ? `${t.slice(0, 45)}…` : t);
    setInput("");
    const reply = respond(t, state);
    if (reply.kind === "emergency") {
      // Safety replies are never delayed.
      append(id, [makeMessage("assistant", reply)]);
      return;
    }
    setThinking(true);
    timer.current = setTimeout(() => {
      append(id, [makeMessage("assistant", reply)]);
      setThinking(false);
    }, 650);
  };

  const sidebar = (
    <>
        <Button
          data-close
          className="w-full"
          icon={<Plus aria-hidden className="h-4 w-4" />}
          onClick={() => {
            setActiveId(undefined);
            setEphemeral(undefined);
          }}
        >
          New conversation
        </Button>
        <h2 className="mt-6 mb-2 px-1 text-xs font-semibold tracking-[0.1em] text-ink-subtle uppercase">History</h2>
        {keep ? (
          state.conversations.length ? (
            <ul className="space-y-1">
              {state.conversations.map((c) => (
                <li key={c.id} className="group flex items-center">
                  <button data-close onClick={() => setActiveId(c.id)} aria-current={c.id === activeId ? "true" : undefined} className={cn("flex min-w-0 flex-1 items-center gap-2 rounded-xl px-3 py-2 text-left text-sm", c.id === activeId ? "bg-primary-soft font-medium text-primary" : "text-ink-muted hover:bg-surface-2 hover:text-ink")}>
                    <MessageSquare aria-hidden className="h-4 w-4 shrink-0" />
                    <span className="truncate">{c.title}</span>
                  </button>
                  <button onClick={() => setConfirm(c.id)} aria-label={`Delete conversation: ${c.title}`} className="rounded-full p-1.5 text-ink-subtle opacity-0 group-hover:opacity-100 hover:text-error focus:opacity-100">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-1 text-sm text-ink-muted">No saved conversations.</p>
          )
        ) : (
          <p className="px-1 text-sm text-ink-muted">History is off. Conversations disappear when you leave this page.</p>
        )}
        {keep && state.conversations.length > 0 && (
          <button onClick={() => setConfirm("all")} className="mt-3 px-1 text-sm font-medium text-error hover:underline">
            Delete all conversations
          </button>
        )}
        <div className="mt-6 space-y-1 rounded-card bg-surface-2 p-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
            <ShieldCheck aria-hidden className="h-4 w-4 text-sage-ink" /> Privacy controls
          </p>
          <Switch
            checked={state.privacy.assistantUsesLogs}
            onChange={(v) => update((s) => ({ ...s, privacy: { ...s.privacy, assistantUsesLogs: v, consentLog: [...s.privacy.consentLog, { id: uid("consent"), at: new Date().toISOString(), text: `Assistant access to logs turned ${v ? "on" : "off"}.` }] } }))}
            label="Use my logs"
            description="Lets the assistant read your cycle and check-ins to personalise answers."
          />
          <Switch
            checked={keep}
            onChange={(v) => {
              update((s) => ({ ...s, privacy: { ...s.privacy, assistantHistory: v }, conversations: v ? s.conversations : [] }));
              if (!v) toast("History turned off and saved conversations deleted");
            }}
            label="Keep history"
            description="Turning this off deletes saved conversations."
          />
        </div>
    </>
  );

  return (
    <div className="-mt-2 grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:block" aria-label="Conversations">
        {sidebar}
      </aside>

      <section className="flex min-h-[calc(100dvh-13rem)] flex-col" aria-label="Chat">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl text-ink sm:text-4xl">Wellness assistant</h1>
            <p className="mt-1 text-sm text-ink-muted">Understand, summarise and prepare. Not a doctor.</p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              className="lg:hidden"
              onClick={() => {
                setActiveId(undefined);
                setEphemeral(undefined);
              }}
              icon={<Plus aria-hidden className="h-4 w-4" />}
            >
              New
            </Button>
            <Button size="sm" variant="secondary" className="lg:hidden" onClick={() => setHistOpen(true)} icon={<MessageSquare aria-hidden className="h-4 w-4" />}>
              History
            </Button>
            <Button size="sm" variant="outline-danger" onClick={() => ui.open("urgent")} icon={<LifeBuoy aria-hidden className="h-4 w-4" />}>
              Urgent help
            </Button>
          </div>
        </div>

        <div className="mb-4 flex items-start gap-3 rounded-2xl bg-tint-lavender px-4 py-3 text-sm text-ink">
          <FlaskConical aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-lavender-ink" />
          <p>
            <span className="font-semibold">Prototype — mock assistant.</span> Replies are pre-written templates, not a live AI model, and nothing leaves your device. It can&apos;t diagnose, prescribe, or advise on stopping medication. {state.privacy.assistantUsesLogs ? "It can currently read your logs." : "It isn't reading your logs."}
          </p>
        </div>

        <div className="flex-1 space-y-5 rounded-card bg-surface-2/60 p-4 sm:p-6" aria-live="polite" aria-relevant="additions">
          {!convo?.messages.length ? (
            <div className="flex h-full flex-col items-center justify-center py-8 text-center">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-tint-sage text-sage-ink">
                <Sparkles aria-hidden className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-serif text-2xl text-ink">How can I help today?</h2>
              <p className="mt-1 max-w-md text-sm text-ink-muted">Try one of these, or ask in your own words.</p>
              <ul className="mt-6 grid w-full max-w-xl gap-2 sm:grid-cols-2">
                {SUGGESTED_PROMPTS.map((p, i) => (
                  <li key={p} className={i === 4 ? "sm:col-span-2" : undefined}>
                    <button onClick={() => send(p)} className="w-full rounded-2xl border border-line bg-surface px-4 py-3 text-left text-sm text-ink shadow-soft hover:border-primary">
                      {p}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              <p className="text-center text-xs text-ink-subtle">{format(new Date(convo.createdAt), "EEEE d MMMM, HH:mm")}</p>
              {convo.messages.map((m) => (
                <Bubble key={m.id} m={m} />
              ))}
              {thinking && (
                <div className="flex gap-3" role="status" aria-label="Assistant is writing">
                  <span aria-hidden className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-tint-sage text-sage-ink">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <span className="flex items-center gap-1 rounded-3xl bg-surface px-4 py-3 shadow-soft">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="h-2 w-2 animate-pulse rounded-full bg-ink-subtle" style={{ animationDelay: `${i * 150}ms` }} />
                    ))}
                  </span>
                </div>
              )}
            </>
          )}
          <div ref={endRef} />
        </div>

        <div className="sticky bottom-24 mt-4 lg:bottom-4">
          {liveEmergency && (
            <div role="alert" className="mb-3 flex items-start gap-3 rounded-2xl border-2 border-caution bg-caution-bg p-4 text-sm text-ink">
              <LifeBuoy aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-caution" />
              <p>
                <span className="font-semibold text-caution">This could be urgent.</span> {EMERGENCY_TEXT}
              </p>
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-end gap-2 rounded-3xl border border-line-strong bg-surface p-2 shadow-lift focus-within:border-primary"
          >
            <label htmlFor="msg" className="sr-only">
              Message the assistant
            </label>
            <textarea
              id="msg"
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder="Ask a question…"
              className="max-h-40 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-[0.9375rem] text-ink placeholder:text-ink-subtle focus:outline-none"
            />
            <Button type="submit" size="icon" aria-label="Send message" disabled={!input.trim() || thinking}>
              <ArrowUp className="h-5 w-5" />
            </Button>
          </form>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-xs text-ink-subtle">
            <Stethoscope aria-hidden className="h-3.5 w-3.5" /> For concerns about your health, speak to a healthcare professional.
          </p>
        </div>
      </section>

      <Dialog open={histOpen} onClose={() => setHistOpen(false)} title="Conversations & privacy" variant="drawer">
        <div onClick={(e) => (e.target as HTMLElement).closest("[data-close]") && setHistOpen(false)}>{sidebar}</div>
      </Dialog>
      <ConfirmDialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        danger
        title={confirm === "all" ? "Delete all conversations?" : "Delete this conversation?"}
        confirmLabel="Delete"
        onConfirm={() => {
          update((s) => ({ ...s, conversations: confirm === "all" ? [] : s.conversations.filter((c) => c.id !== confirm) }));
          if (confirm === "all" || confirm === activeId) setActiveId(undefined);
          toast("Deleted");
        }}
      >
        This can&apos;t be undone.
      </ConfirmDialog>
    </div>
  );
}
