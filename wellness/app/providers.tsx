"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { WellnessProvider } from "@/hooks/useWellness";
import { ToastProvider } from "@/components/ui/toast";
import { AppEffects } from "@/components/layout/app-effects";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <WellnessProvider>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AppEffects />
          {children}
        </ToastProvider>
      </MotionConfig>
    </WellnessProvider>
  );
}
