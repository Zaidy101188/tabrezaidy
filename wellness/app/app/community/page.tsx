"use client";

import { useMemo, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { Ban, Flag, FlaskConical, MessageSquare, PenLine, ShieldCheck, UserRound, EyeOff } from "lucide-react";
import type { CommunityThread, CommunityTopic } from "@/types";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Switch, Textarea, Checkbox } from "@/components/ui/field";
import { Badge, EmptyState, Notice } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { COMMUNITY_TOPICS } from "@/lib/constants";
import { cn, plural, uid } from "@/lib/utils";

const GUIDELINES = [
  "Be kind. Everyone's experience is valid, and journeys differ.",
  "No medical advice. Share experiences, not diagnoses or doses.",
  "Protect privacy — yours and others'. Don't share names, locations, contact details or identifying photos.",
  "No selling, promotion or recruiting.",
  "If someone may be in danger, encourage them to contact emergency services — and report the post so moderators can help.",
];

const REPORT_REASONS = ["Harmful or unsafe advice", "Harassment or unkindness", "Spam or promotion", "Shares someone's private information", "Someone may be at risk", "Something else"];

const PII = /(\b[\w.+-]+@[\w-]+\.[\w.]+\b)|(\+?\d[\d\s-]{8,}\d)/;
const topicLabel = (t: CommunityTopic) => COMMUNITY_TOPICS.find((x) => x.id === t)!.label;
const ago = (iso: string) => `${formatDistanceToNowStrict(new Date(iso))} ago`;

export default function CommunityPage() {
  const { state, update } = useWellness();
  const toast = useToast();
  const c = state.community;
  const [topic, setTopic] = useState<CommunityTopic | "all">("all");
  const [open, setOpen] = useState<CommunityThread | null>(null);
  const [composer, setComposer] = useState(false);
  const [guidelines, setGuidelines] = useState(false);
  const [report, setReport] = useState<{ id: string; label: string } | null>(null);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [draft, setDraft] = useState({ topic: "wellness" as CommunityTopic, title: "", body: "", anonymous: true, agreed: false });
  const [reply, setReply] = useState({ body: "", anonymous: true });

  const visible = useMemo(() => c.threads.filter((t) => (topic === "all" || t.topic === topic) && !c.blocked.includes(t.author + (t.anonymous ? "#anon" : ""))).sort((a, b) => b.at.localeCompare(a.at)), [c, topic]);
  const thread = open ? c.threads.find((t) => t.id === open.id) ?? null : null;

  const setCommunity = (fn: (x: typeof c) => typeof c) => update((s) => ({ ...s, community: fn(s.community) }));
  const authorName = (anon: boolean) => (anon ? "Anonymous" : c.alias);
  const piiWarning = PII.test(draft.body + draft.title);

  return (
    <div>
      <PageHeader
        eyebrow="Community"
        title="You're not the only one"
        description="Topic-based conversations, moderated with care. Share experiences — never your private health data."
        actions={
          <>
            <Button icon={<PenLine aria-hidden className="h-4 w-4" />} onClick={() => setComposer(true)}>
              Start a thread
            </Button>
            <Button variant="secondary" icon={<ShieldCheck aria-hidden className="h-4 w-4" />} onClick={() => setGuidelines(true)}>
              Guidelines
            </Button>
          </>
        }
      />

      <Notice tone="info" className="mb-6" title="Community prototype">
        <span className="inline-flex items-start gap-1.5">
          <FlaskConical aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
          Threads marked “Sample” were written for this prototype — there are no real members yet. Anything you post stays on this device. A live community needs a backend with moderation, accounts and abuse reporting.
        </span>
      </Notice>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <div role="group" aria-label="Filter by topic" className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {[{ id: "all" as const, label: "All topics" }, ...COMMUNITY_TOPICS].map((t) => (
              <button key={t.id} aria-pressed={topic === t.id} onClick={() => setTopic(t.id)} className={cn("h-9 shrink-0 rounded-full border px-4 text-sm", topic === t.id ? "border-primary bg-primary text-on-primary" : "border-line-strong bg-surface text-ink hover:border-ink-subtle")}>
                {t.label}
              </button>
            ))}
          </div>
          {visible.length ? (
            <ul className="space-y-3">
              {visible.map((t) => {
                const reported = c.reported.includes(t.id);
                return (
                  <li key={t.id}>
                    <Card padded={false} className="transition-shadow hover:shadow-lift">
                      {reported ? (
                        <p className="flex items-center gap-2 p-5 text-sm text-ink-muted">
                          <EyeOff aria-hidden className="h-4 w-4" /> You reported this thread. It&apos;s hidden for you while moderators review it.
                        </p>
                      ) : (
                        <button className="block w-full p-5 text-left" onClick={() => setOpen(t)}>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="sage">{topicLabel(t.topic)}</Badge>
                            {t.sample && <Badge tone="lavender">Sample</Badge>}
                            {t.mine && <Badge tone="forest">Your post · on this device</Badge>}
                          </div>
                          <h2 className="mt-2.5 text-lg font-semibold text-ink">{t.title}</h2>
                          <p className="mt-1 line-clamp-2 text-[0.9375rem] text-ink-muted">{t.body}</p>
                          <p className="mt-3 flex items-center gap-3 text-xs text-ink-subtle">
                            <span className="inline-flex items-center gap-1">
                              <UserRound aria-hidden className="h-3.5 w-3.5" /> {t.anonymous ? "Anonymous" : t.author}
                            </span>
                            <span>{ago(t.at)}</span>
                            <span className="inline-flex items-center gap-1">
                              <MessageSquare aria-hidden className="h-3.5 w-3.5" /> {plural(t.replies.length, "reply", "replies")}
                            </span>
                          </p>
                        </button>
                      )}
                    </Card>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState icon={MessageSquare} title="No threads here yet" action={<Button size="sm" onClick={() => setComposer(true)}>Start one</Button>}>
              Be the first to start a conversation on this topic.
            </EmptyState>
          )}
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader title="Your community privacy" icon={<ShieldCheck aria-hidden className="h-5 w-5 text-sage-ink" />} />
            <Field label="Display name (alias)" hint="Never your real name unless you choose">
              {(p) => <Input value={c.alias} onChange={(e) => setCommunity((x) => ({ ...x, alias: e.target.value.slice(0, 32) }))} {...p} />}
            </Field>
            <div className="mt-2 divide-y divide-line">
              <Switch checked={state.privacy.communityShowJourney} onChange={(v) => update((s) => ({ ...s, privacy: { ...s.privacy, communityShowJourney: v } }))} label="Show my journey on posts" description="Off: your health journey is never attached to posts." />
            </div>
            {c.blocked.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-ink">Blocked ({c.blocked.length})</p>
                <button onClick={() => setCommunity((x) => ({ ...x, blocked: [] }))} className="mt-1 text-sm font-medium text-primary hover:underline">
                  Unblock all
                </button>
              </div>
            )}
          </Card>
          <Card tone="sage">
            <p className="font-semibold text-ink">How moderation works</p>
            <p className="mt-1 text-sm text-ink-muted">In the full product, trained moderators review reports, posts that mention urgent risk are escalated, and health-sensitive details are flagged before publishing.</p>
          </Card>
        </aside>
      </div>

      {/* Thread */}
      <Dialog open={!!thread} onClose={() => setOpen(null)} title={thread?.title ?? ""} variant="drawer">
        {thread && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="sage">{topicLabel(thread.topic)}</Badge>
              {thread.sample && <Badge tone="lavender">Sample</Badge>}
            </div>
            <div>
              <p className="text-xs text-ink-subtle">
                {thread.anonymous ? "Anonymous" : thread.author} · {ago(thread.at)}
              </p>
              <p className="mt-2 leading-relaxed whitespace-pre-wrap text-ink">{thread.body}</p>
            </div>
            {!thread.mine && (
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" icon={<Flag aria-hidden className="h-4 w-4" />} onClick={() => setReport({ id: thread.id, label: thread.title })}>
                  Report
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={<Ban aria-hidden className="h-4 w-4" />}
                  onClick={() => {
                    setCommunity((x) => ({ ...x, blocked: [...x.blocked, thread.author + (thread.anonymous ? "#anon" : "")] }));
                    setOpen(null);
                    toast("You won't see posts from this member");
                  }}
                >
                  Block
                </Button>
              </div>
            )}
            <div className="border-t border-line pt-4">
              <p className="text-sm font-semibold text-ink">{plural(thread.replies.length, "reply", "replies")}</p>
              <ul className="mt-3 space-y-3">
                {thread.replies.map((r) => (
                  <li key={r.id} className="rounded-2xl bg-surface-2 p-4">
                    <p className="text-xs text-ink-subtle">
                      {r.anonymous ? "Anonymous" : r.author}
                      {r.mine && " (you)"} · {ago(r.at)}
                    </p>
                    <p className="mt-1 text-[0.9375rem] text-ink">{r.body}</p>
                  </li>
                ))}
              </ul>
            </div>
            <form
              className="space-y-3 border-t border-line pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!reply.body.trim()) return;
                setCommunity((x) => ({ ...x, threads: x.threads.map((t) => (t.id === thread.id ? { ...t, replies: [...t.replies, { id: uid("r"), author: authorName(reply.anonymous), anonymous: reply.anonymous, body: reply.body.trim(), at: new Date().toISOString(), mine: true }] } : t)) }));
                setReply({ body: "", anonymous: reply.anonymous });
                toast("Reply added (on this device only)");
              }}
            >
              <Field label="Add a reply">{(p) => <Textarea value={reply.body} onChange={(e) => setReply({ ...reply, body: e.target.value })} placeholder="Share your experience kindly" {...p} />}</Field>
              {PII.test(reply.body) && (
                <Notice tone="warning" compact>
                  This looks like it contains contact details. Consider removing them to protect your privacy.
                </Notice>
              )}
              <div className="flex items-center justify-between gap-3">
                <Checkbox checked={reply.anonymous} onChange={(v) => setReply({ ...reply, anonymous: v })} label="Reply anonymously" />
                <Button type="submit" size="sm" disabled={!reply.body.trim()}>
                  Reply
                </Button>
              </div>
            </form>
          </div>
        )}
      </Dialog>

      {/* Composer */}
      <Dialog
        open={composer}
        onClose={() => setComposer(false)}
        title="Start a thread"
        description="Posts here stay on this device in the prototype."
        footer={
          <>
            <Button variant="ghost" onClick={() => setComposer(false)}>
              Cancel
            </Button>
            <Button
              disabled={!draft.title.trim() || !draft.body.trim() || !draft.agreed}
              onClick={() => {
                const t: CommunityThread = { id: uid("t"), topic: draft.topic, title: draft.title.trim(), body: draft.body.trim(), author: authorName(draft.anonymous), anonymous: draft.anonymous, at: new Date().toISOString(), replies: [], mine: true };
                setCommunity((x) => ({ ...x, threads: [t, ...x.threads] }));
                setDraft({ topic: draft.topic, title: "", body: "", anonymous: true, agreed: true });
                setComposer(false);
                toast("Posted (visible only on this device)");
              }}
            >
              Post
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Topic">
            {(p) => (
              <Select value={draft.topic} onChange={(e) => setDraft({ ...draft, topic: e.target.value as CommunityTopic })} {...p}>
                {COMMUNITY_TOPICS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Title">{(p) => <Input value={draft.title} maxLength={120} onChange={(e) => setDraft({ ...draft, title: e.target.value })} {...p} />}</Field>
          <Field label="Your post">{(p) => <Textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} className="min-h-36" {...p} />}</Field>
          {piiWarning && (
            <Notice tone="warning" compact>
              This looks like it contains an email address or phone number. Public posts should never include contact details.
            </Notice>
          )}
          <Switch checked={draft.anonymous} onChange={(v) => setDraft({ ...draft, anonymous: v })} label="Post anonymously" description={draft.anonymous ? "Shown as “Anonymous”." : `Shown as “${c.alias}”.`} />
          <p className="text-xs text-ink-subtle">Your logs, cycle data and journey are never attached to posts{state.privacy.communityShowJourney ? " (except the journey label you allowed)" : ""}.</p>
          <Checkbox
            checked={draft.agreed}
            onChange={(v) => setDraft({ ...draft, agreed: v })}
            label={
              <>
                I&apos;ve read the{" "}
                <button type="button" className="font-medium text-primary underline" onClick={() => setGuidelines(true)}>
                  community guidelines
                </button>
              </>
            }
          />
        </div>
      </Dialog>

      <Dialog open={guidelines} onClose={() => setGuidelines(false)} title="Community guidelines" size="sm">
        <ol className="list-decimal space-y-3 pl-5 text-[0.9375rem] text-ink">
          {GUIDELINES.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ol>
      </Dialog>

      <Dialog
        open={!!report}
        onClose={() => setReport(null)}
        title="Report this post"
        description="Reports are confidential. The author isn't told who reported them."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setReport(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (report) setCommunity((x) => ({ ...x, reported: [...x.reported, report.id] }));
                setReport(null);
                setOpen(null);
                toast("Thanks — reported for review (prototype: stored on this device)");
              }}
            >
              Send report
            </Button>
          </>
        }
      >
        <fieldset className="space-y-2">
          <legend className="sr-only">Reason</legend>
          {REPORT_REASONS.map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary-soft">
              <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} className="accent-[var(--primary)]" /> {r}
            </label>
          ))}
        </fieldset>
        {reason === "Someone may be at risk" && (
          <Notice tone="caution" className="mt-4" compact>
            If you believe someone is in immediate danger, contact emergency services.
          </Notice>
        )}
      </Dialog>
    </div>
  );
}
