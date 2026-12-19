"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import type { Group } from "./types";

export type Loadable<T> = {
  data: T | undefined;
  error: unknown;
  loading: boolean;
  reload: () => void;
  setData: (next: T | ((prev: T | undefined) => T)) => void;
};

/** Runs `load` on mount and whenever `key` changes. Ignores responses from stale keys. */
export function useApi<T>(key: string | null, load: () => Promise<T>): Loadable<T> {
  const [data, setDataState] = useState<T | undefined>(undefined);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState<boolean>(key !== null);
  const [tick, setTick] = useState(0);
  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(() => {
    if (key === null) return;
    let alive = true;
    setLoading(true);
    setError(null);
    loadRef
      .current()
      .then(result => alive && setDataState(result))
      .catch(e => alive && setError(e))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [key, tick]);

  const reload = useCallback(() => setTick(t => t + 1), []);
  const setData = useCallback((next: T | ((prev: T | undefined) => T)) => {
    setDataState(prev => (typeof next === "function" ? (next as (p: T | undefined) => T)(prev) : next));
  }, []);

  return { data, error, loading, reload, setData };
}

export function useGroup(groupId: string) {
  return useApi<Group>(`group:${groupId}`, () => api.getGroup({ groupId }));
}

/** Re-renders every `ms` so countdowns stay fresh. */
export function useNow(ms = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** True when the user asked the OS to reduce motion. */
export function useReducedMotionPref() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduce;
}
