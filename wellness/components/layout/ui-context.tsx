"use client";

import { createContext, useContext } from "react";

export type SheetName = "quick" | "period" | "symptoms" | "note" | "breathing" | "urgent" | null;

export const AppUIContext = createContext<{ open: (s: Exclude<SheetName, null>) => void; close: () => void }>({
  open: () => {},
  close: () => {},
});

export const useAppUI = () => useContext(AppUIContext);
