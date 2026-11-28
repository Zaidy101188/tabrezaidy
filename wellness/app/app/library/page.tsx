"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Bookmark, History, Search } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Input } from "@/components/ui/field";
import { Tabs } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/feedback";
import { ArticleCard, BookmarkButton } from "@/components/library/article-card";
import { ArticleArt } from "@/components/illustrations";
import { ARTICLES, readingMinutes, articleBySlug } from "@/data/library";
import { LIBRARY_CATEGORIES, type LibraryCategory } from "@/lib/constants";
import { libraryCategoriesFor } from "@/lib/personalization";
import { cn, fmtDay } from "@/lib/utils";

type View = "browse" | "saved" | "history";

export default function LibraryPage() {
  const { state } = useWellness();
  const [view, setView] = useState<View>("browse");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<LibraryCategory | "for-you" | "all">("all");
  const mine = libraryCategoriesFor(state.journeys);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return ARTICLES.filter((a) => (cat === "all" ? true : cat === "for-you" ? mine.includes(a.category) : a.category === cat)).filter(
      (a) => !term || `${a.title} ${a.description} ${a.category} ${a.sections.map((s) => s.heading + s.body.join(" ")).join(" ")}`.toLowerCase().includes(term),
    );
  }, [q, cat, mine]);

  const featured = ARTICLES.find((a) => mine.includes(a.category)) ?? ARTICLES[0];
  const saved = state.library.bookmarks.map(articleBySlug).filter(Boolean);
  const history = [...state.library.history].sort((a, b) => b.at.localeCompare(a.at)).filter((h, i, arr) => arr.findIndex((x) => x.slug === h.slug) === i);

  return (
    <div>
      <PageHeader eyebrow="Health library" title="Learn, at your pace" description="Compassionate, science-informed reading — written in plain language." />

      {view === "browse" && !q && cat === "all" && (
        <Link href={`/app/library/${featured.slug}`} className="group relative mb-8 grid overflow-hidden rounded-xl2 bg-surface shadow-soft md:grid-cols-2">
          <div className="relative aspect-[16/10] md:aspect-auto">
            <ArticleArt tone={featured.tone} motif={featured.motif} seed={ARTICLES.indexOf(featured)} className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.02]" />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-10">
            <p className="text-xs font-semibold tracking-[0.1em] text-ink-subtle uppercase">Featured for you · {featured.category}</p>
            <h2 className="mt-3 font-serif text-3xl leading-tight text-ink sm:text-4xl">{featured.title}</h2>
            <p className="mt-3 text-ink-muted">{featured.description}</p>
            <p className="mt-5 text-sm font-semibold text-primary group-hover:underline">Read · {readingMinutes(featured)} min</p>
          </div>
        </Link>
      )}

      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Tabs
          label="Library view"
          value={view}
          onChange={setView}
          tabs={[
            { id: "browse", label: "Browse" },
            { id: "saved", label: "Saved", count: saved.length },
            { id: "history", label: "History" },
          ]}
        />
        {view === "browse" && (
          <div className="relative md:w-80">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <label htmlFor="lib-q" className="sr-only">
              Search the library
            </label>
            <Input id="lib-q" type="search" placeholder="Search articles" value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
          </div>
        )}
      </div>

      {view === "browse" && (
        <>
          <div role="group" aria-label="Filter by category" className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {(["all", "for-you", ...LIBRARY_CATEGORIES] as const).map((c) => (
              <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className={cn("h-9 shrink-0 rounded-full border px-4 text-sm transition-colors", cat === c ? "border-primary bg-primary text-on-primary" : "border-line-strong bg-surface text-ink hover:border-ink-subtle")}>
                {c === "all" ? "All" : c === "for-you" ? "For you" : c}
              </button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            {results.length} articles
          </p>
          {results.length ? (
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((a) => (
                <li key={a.slug}>
                  <ArticleCard article={a} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={BookOpen} title="No articles found">
              Try another word, or browse all categories. You can also ask the assistant to find something.
            </EmptyState>
          )}
        </>
      )}

      {view === "saved" &&
        (saved.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {saved.map((a) => (
              <li key={a!.slug}>
                <ArticleCard article={a!} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Bookmark} title="Nothing saved yet">
            Tap the bookmark on any article to keep it here.
          </EmptyState>
        ))}

      {view === "history" &&
        (history.length ? (
          <ul className="divide-y divide-line rounded-card border border-line bg-surface">
            {history.map((h) => {
              const a = articleBySlug(h.slug);
              if (!a) return null;
              return (
                <li key={h.slug} className="flex items-center gap-3 p-3 pr-4">
                  <div className="flex-1">
                    <ArticleCard article={a} layout="horizontal" />
                  </div>
                  <span className="hidden text-xs text-ink-subtle sm:block">Read {fmtDay(h.at.slice(0, 10), "d MMM")}</span>
                  <BookmarkButton slug={a.slug} title={a.title} />
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState icon={History} title="No reading history">
            Articles you open will appear here. History stays on this device.
          </EmptyState>
        ))}
    </div>
  );
}
