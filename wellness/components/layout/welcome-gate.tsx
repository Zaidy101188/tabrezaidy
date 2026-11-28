"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useWellness } from "@/hooks/useWellness";
import { Button } from "@/components/ui/button";
import { Blob, Logo } from "@/components/illustrations";

/** Shown when someone opens the app before onboarding. */
export function WelcomeGate({ onStart }: { onStart: () => void }) {
  const { loadDemo } = useWellness();
  const router = useRouter();
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden px-5 py-16">
      <Blob className="absolute -top-40 -right-40 h-[520px] w-[520px] text-tint-lavender" />
      <Blob variant={2} className="absolute -bottom-48 -left-40 h-[520px] w-[520px] text-tint-sage" />
      <div className="relative w-full max-w-md text-center">
        <Logo className="justify-center" />
        <h1 className="mt-8 font-serif text-4xl leading-tight text-ink">Let&apos;s set up your space</h1>
        <p className="mt-3 text-ink-muted">Answer a few optional questions so Wren fits your journey — or look around first with clearly labelled demo data.</p>
        <div className="mt-8 flex flex-col gap-3">
          <Button size="lg" onClick={onStart}>
            Start your journey <ArrowRight aria-hidden className="h-4 w-4" />
          </Button>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => {
              loadDemo("cycle");
              router.push("/app");
            }}
          >
            <Sparkles aria-hidden className="h-4 w-4" /> Explore with demo data
          </Button>
        </div>
      </div>
    </div>
  );
}
