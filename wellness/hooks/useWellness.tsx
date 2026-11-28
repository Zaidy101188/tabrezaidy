"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { DemoPersona, WellnessState } from "@/types";
import { baseState, createDemoState } from "@/data/demo";
import * as storage from "@/services/storage";

type ArrayKeys = Extract<
  {
    [K in keyof WellnessState]-?: WellnessState[K] extends { id: string }[] ? K : never;
  }[keyof WellnessState],
  keyof WellnessState
>;
type ItemOf<K extends ArrayKeys> = WellnessState[K] extends (infer T)[] ? T : never;

interface Ctx {
  state: WellnessState;
  hydrated: boolean;
  hasSaved: boolean;
  update: (fn: (s: WellnessState) => WellnessState) => void;
  patch: (p: Partial<WellnessState>) => void;
  upsert: <K extends ArrayKeys>(key: K, item: ItemOf<K>) => void;
  remove: <K extends ArrayKeys>(key: K, id: string) => void;
  loadDemo: (persona?: DemoPersona) => void;
  startFresh: () => WellnessState;
  wipeAll: () => void;
}

const WellnessContext = createContext<Ctx | null>(null);

export function WellnessProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WellnessState>(() => baseState());
  const [hydrated, setHydrated] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const skipSave = useRef(true);

  useEffect(() => {
    const saved = storage.load();
    if (saved) {
      setState(saved);
      setHasSaved(true);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    // Only persist once the person has started (onboarding or demo).
    if (state.onboarded || state.isDemo || state.journeys.length) {
      storage.save(state);
      setHasSaved(true);
    }
  }, [state, hydrated]);

  const update = useCallback((fn: (s: WellnessState) => WellnessState) => setState((s) => fn(s)), []);
  const patch = useCallback((p: Partial<WellnessState>) => setState((s) => ({ ...s, ...p })), []);

  const upsert = useCallback(<K extends ArrayKeys>(key: K, item: ItemOf<K>) => {
    setState((s) => {
      const list = s[key] as unknown as { id: string }[];
      const it = item as unknown as { id: string };
      const exists = list.some((x) => x.id === it.id);
      const next = exists ? list.map((x) => (x.id === it.id ? it : x)) : [...list, it];
      return { ...s, [key]: next };
    });
  }, []);

  const remove = useCallback(<K extends ArrayKeys>(key: K, id: string) => {
    setState((s) => ({ ...s, [key]: (s[key] as unknown as { id: string }[]).filter((x) => x.id !== id) }));
  }, []);

  const loadDemo = useCallback((persona: DemoPersona = "cycle") => {
    setState((prev) => {
      const demo = createDemoState(persona);
      // Keep the person's own appearance and privacy choices when swapping personas.
      return prev.isDemo || prev.onboarded
        ? { ...demo, appearance: prev.appearance, privacy: { ...demo.privacy, storage: prev.privacy.storage, privacyScreen: prev.privacy.privacyScreen } }
        : demo;
    });
  }, []);

  const startFresh = useCallback(() => {
    const fresh = baseState();
    setState(fresh);
    return fresh;
  }, []);

  const wipeAll = useCallback(() => {
    storage.wipe();
    skipSave.current = true;
    setState(baseState());
    setHasSaved(false);
  }, []);

  const value = useMemo(
    () => ({ state, hydrated, hasSaved, update, patch, upsert, remove, loadDemo, startFresh, wipeAll }),
    [state, hydrated, hasSaved, update, patch, upsert, remove, loadDemo, startFresh, wipeAll],
  );

  return <WellnessContext.Provider value={value}>{children}</WellnessContext.Provider>;
}

export function useWellness() {
  const ctx = useContext(WellnessContext);
  if (!ctx) throw new Error("useWellness must be used inside WellnessProvider");
  return ctx;
}
