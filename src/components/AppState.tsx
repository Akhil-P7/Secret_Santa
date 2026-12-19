"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type CurrentGroup = { id: string; name: string } | null;

type AppState = {
  /** null until read from localStorage (avoids a flash of the wrong switch state). */
  snow: boolean | null;
  setSnow: (on: boolean) => void;
  currentGroup: CurrentGroup;
  setCurrentGroup: (g: CurrentGroup) => void;
};

const Ctx = createContext<AppState | null>(null);
const SNOW_KEY = "let-it-snow";

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [snow, setSnowState] = useState<boolean | null>(null);
  const [currentGroup, setCurrentGroup] = useState<CurrentGroup>(null);

  useEffect(() => {
    try {
      setSnowState(localStorage.getItem(SNOW_KEY) !== "off");
    } catch {
      setSnowState(true);
    }
  }, []);

  const setSnow = useCallback((on: boolean) => {
    setSnowState(on);
    try {
      localStorage.setItem(SNOW_KEY, on ? "on" : "off");
    } catch {
      // Private browsing: the switch still works for this visit.
    }
  }, []);

  const value = useMemo(() => ({ snow, setSnow, currentGroup, setCurrentGroup }), [snow, setSnow, currentGroup]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAppState must be used inside AppStateProvider");
  return v;
}
