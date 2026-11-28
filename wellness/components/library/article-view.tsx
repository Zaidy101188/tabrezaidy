"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Sparkles } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { articleBySlug, ARTICLES, readingMinutes } from "@/data/library";
import { ArticleArt } from "@/components/illustrations";
import { Notice } from "@/components/ui/feedback";
import { ArticleCard, useBookmark } from "./article-card";
import { Button } from "@/components/ui/button";
import { Bookmark, BookmarkCheck } from "lucide-react";

export function ArticleView({ slug }: { slug: string }) {
  const { update } = useWellness();
  const a = articleBySlug(slug);
  const { saved, toggle } = useBookmark(slug);

  useEffect(() => {
    if (!a) return;
    update((s) => ({ ...s, library: { ...s.library, history: [...s.library.history.filter((h) => h.slug !== slug), { slug, at: new Date().toISOString() }].slice(-50) } }));
  }, [slug, a, update]);

  if (!a) return <p>Article not found.</p>;
  const related = ARTICLES.filter((x) => x.slug !== a.slug && x.category === a.category).concat(ARTICLES.filter((x) => x.slug !== a.slug && x.category !== a.category && x.tone === a.tone)).slice(0, 3);

  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/app/library" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
        <ArrowLeft aria-hidden className="h-4 w-4" /> Library
      </Link>
      <header>
        <p className="text-xs font-semibold tracking-[0.1em] text-ink-subtle uppercase">{a.category}</p>
        <h1 className="mt-3 font-serif text-[2.4rem] leading-[1.08] text-ink sm:text-5xl">{a.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">{a.description}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-sm text-ink-subtle">
            <Clock aria-hidden className="h-4 w-4" /> {readingMinutes(a)} min read
          </span>
          <Button size="sm" variant={saved ? "soft" : "secondary"} onClick={toggle} aria-pressed={saved} icon={saved ? <BookmarkCheck aria-hidden className="h-4 w-4" /> : <Bookmark aria-hidden className="h-4 w-4" />}>
            {saved ? "Saved" : "Save"}
          </Button>
        </div>
      </header>
      <div className="mt-8 aspect-[16/8] overflow-hidden rounded-xl2">
        <ArticleArt tone={a.tone} motif={a.motif} seed={ARTICLES.indexOf(a)} />
      </div>
      <div className="mt-10 space-y-9">
        {a.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-serif text-[1.75rem] leading-tight text-ink">{s.heading}</h2>
            <div className="mt-3 space-y-4 text-[1.0625rem] leading-[1.75] text-ink">
              {s.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
        {a.seekCare && (
          <Notice tone="caution" title="When to seek care">
            {a.seekCare}
          </Notice>
        )}
      </div>
      <div className="mt-10 flex flex-col gap-4 rounded-card bg-tint-lavender p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-ink">Have a question about this?</p>
          <p className="text-sm text-ink-muted">The assistant can explain terms or help you prepare questions for an appointment.</p>
        </div>
        <Link href="/app/assistant" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-on-primary">
          <Sparkles aria-hidden className="h-4 w-4" /> Ask the assistant
        </Link>
      </div>
      <p className="mt-6 text-xs leading-relaxed text-ink-subtle">
        General information for education. It isn&apos;t a diagnosis or a substitute for advice from a healthcare professional. Prototype content — in production, each article would show its clinical reviewer and review date.
      </p>
      {related.length > 0 && (
        <section className="mt-12" aria-labelledby="related">
          <h2 id="related" className="mb-4 font-serif text-2xl text-ink">
            Keep reading
          </h2>
          <ul className="grid gap-5 sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <ArticleCard article={r} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
