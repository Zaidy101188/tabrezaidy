import type { WellnessState } from "@/types";
import { STATE_VERSION } from "@/data/demo";

/**
 * Storage adapter for the prototype.
 *
 * PROTOTYPE ONLY. Health data should not live in browser storage in
 * production. Here we:
 *  - default to sessionStorage (cleared when the tab/browser closes),
 *  - only use localStorage when the user explicitly opts in
 *    ("Keep my data on this device" in Privacy), and
 *  - never send data anywhere.
 *
 * In production this module becomes a thin client for an
 * authenticated API (e.g. Supabase with row-level security,
 * encryption at rest, and audit logging). The rest of the app only
 * talks to `load`, `save` and `wipe`, so the swap is contained here.
 */

const STATE_KEY = "wren.state";
const MODE_KEY = "wren.storage-mode"; // non-sensitive flag
const APPEARANCE_KEY = "wren.appearance"; // non-sensitive, read before hydration

type Mode = WellnessState["privacy"]["storage"];

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

function store(mode: Mode): Storage | undefined {
  if (typeof window === "undefined") return undefined;
  return safe(() => (mode === "device" ? window.localStorage : window.sessionStorage), undefined);
}

export function currentMode(): Mode {
  return safe(() => (window.localStorage.getItem(MODE_KEY) === "device" ? "device" : "session"), "session");
}

export function load(): WellnessState | undefined {
  const raw = safe(() => store(currentMode())?.getItem(STATE_KEY) ?? null, null);
  if (!raw) return undefined;
  const parsed = safe(() => JSON.parse(raw) as WellnessState, undefined);
  if (!parsed || parsed.version !== STATE_VERSION) return undefined;
  return parsed;
}

export function save(state: WellnessState) {
  const mode = state.privacy.storage;
  const previous = currentMode();
  safe(() => {
    if (mode === "device") window.localStorage.setItem(MODE_KEY, "device");
    else window.localStorage.removeItem(MODE_KEY);
    if (previous !== mode) store(previous)?.removeItem(STATE_KEY);
    store(mode)?.setItem(STATE_KEY, JSON.stringify(state));
    window.localStorage.setItem(APPEARANCE_KEY, JSON.stringify(state.appearance));
  }, undefined);
}

export function wipe() {
  safe(() => {
    window.sessionStorage.removeItem(STATE_KEY);
    window.localStorage.removeItem(STATE_KEY);
    window.localStorage.removeItem(MODE_KEY);
    window.localStorage.removeItem(APPEARANCE_KEY);
  }, undefined);
}

export const APPEARANCE_STORAGE_KEY = APPEARANCE_KEY;
