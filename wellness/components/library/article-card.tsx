"use client";

import Link from "next/link";
import { Bookmark, BookmarkCheck, Clock } from "lucide-react";
import type { Article } from "@/data/library";
import { readingMinutes, ARTICLES } from "@/data/library";
import { ArticleArt } from "@/components/illustrations";
import { useWellness } from "@/hooks/useWellness";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function useBookmark(slug: string) {
  const { state, update } = useWellness();
  const toast = useToast();
  const saved = state.library.bookmarks.includes(slug);
  const toggle = () => {
    update((s) => ({ ...s, library: { ...s.library, bookmarks: saved ? s.library.bookmarks.filter((b) => b !== slug) : [...s.library.bookmarks, slug] } }));
    toast(saved ? "Removed from saved" : "Saved for later");
  };
  return { saved, toggle };
}

export function BookmarkButton({ slug, title, className }: { slug: string; title: string; className?: string }) {
  const { saved, toggle } = useBookmark(slug);
  const Icon = saved ? BookmarkCheck : Bookmark;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        toggle();
      }}
      aria-pressed={saved}
      aria-label={saved ? `Remove "${title}" from saved` : `Save "${title}"`}
      className={cn("inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-ink shadow-soft backdrop-blur transition-colors hover:bg-surface", saved && "text-primary", className)}
    >
      <Icon className={cn("h-4 w-4", saved && "fill-current")} />
    </button>
  );
}

export function ArticleCard({ article, layout = "vertical" }: { article: Article; layout?: "vertical" | "horizontal" }) {
  const seed = ARTICLES.indexOf(article);
  const mins = readingMinutes(article);
  if (layout === "horizontal") {
    return (
      <Link href={`/app/library/${article.slug}`} className="group flex items-center gap-4 rounded-2xl p-2 transition-colors hover:bg-surface-2">
        <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl">
          <ArticleArt tone={article.tone} motif={article.motif} seed={seed} />
        </span>
        <span className="min-w-0">
          <span className="block text-xs text-ink-subtle">
            {article.category} · {mins} min
          </span>
          <span className="mt-0.5 line-clamp-2 block text-[0.9375rem] leading-snug font-medium text-ink group-hover:underline">{article.title}</span>
        </span>
      </Link>
    );
  }
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line/70 bg-surface shadow-soft transition-shadow hover:shadow-lift">
      <div className="relative aspect-[16/10] overflow-hidden">
        <ArticleArt tone={article.tone} motif={article.motif} seed={seed} className="transition-transform duration-500 group-hover:scale-[1.03]" />
        <BookmarkButton slug={article.slug} title={article.title} className="absolute top-3 right-3 z-10" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-ink-subtle">{article.category}</p>
        <h3 className="mt-1.5 font-serif text-xl leading-snug text-ink">
          <Link href={`/app/library/${article.slug}`} className="after:absolute after:inset-0 focus:outline-none focus-visible:after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-[var(--ring)]">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">{article.description}</p>
        <p className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-ink-subtle">
          <Clock aria-hidden className="h-3.5 w-3.5" /> {mins} min read
        </p>
      </div>
    </article>
  );
}
