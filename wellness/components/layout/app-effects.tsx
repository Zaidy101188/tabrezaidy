"use client";

import { useEffect } from "react";
import { useWellness } from "@/hooks/useWellness";

/** Applies appearance + privacy preferences to <html>. */
export function AppEffects() {
  const { state, hydrated } = useWellness();
  const { theme, textSize, reduceMotion, contrast, language } = state.appearance;
  const privacyScreen = state.privacy.privacyScreen;

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => root.setAttribute("data-theme", theme === "system" ? (mq.matches ? "dark" : "light") : theme);
    apply();
    root.setAttribute("data-text-size", textSize);
    root.setAttribute("data-reduce-motion", reduceMotion ? "on" : "off");
    root.setAttribute("data-contrast", contrast);
    root.lang = language;
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme, textSize, reduceMotion, contrast, language, hydrated]);

  useEffect(() => {
    const root = document.documentElement;
    if (!privacyScreen) {
      root.removeAttribute("data-privacy-blur");
      return;
    }
    const on = () => root.setAttribute("data-privacy-blur", document.hidden ? "on" : "off");
    const blur = () => root.setAttribute("data-privacy-blur", "on");
    const focus = () => root.setAttribute("data-privacy-blur", "off");
    document.addEventListener("visibilitychange", on);
    window.addEventListener("blur", blur);
    window.addEventListener("focus", focus);
    return () => {
      document.removeEventListener("visibilitychange", on);
      window.removeEventListener("blur", blur);
      window.removeEventListener("focus", focus);
      root.removeAttribute("data-privacy-blur");
    };
  }, [privacyScreen]);

  return null;
}
