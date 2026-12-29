"use client";
import { useSyncExternalStore } from "react";
import type { SolvedDays } from "@/lib/judge/daily";
import type { Language } from "@/lib/judge/types";
import { afterSubmit, NO_STREAK, type Streak } from "@/lib/practice-streak";

/** A value kept in this browser and shared by everything on the page that shows it. */
function stored<T extends object>(key: string, initial: T, valid: (v: T) => boolean) {
  let value = initial;
  let loaded = false;
  const listeners = new Set<() => void>();
  const read = () => {
    loaded = true;
    try {
      const v = JSON.parse(localStorage.getItem(key) ?? "null");
      if (v && valid(v)) value = { ...initial, ...v };
    } catch {
      /* Storage may be disabled. Keep going in memory. */
    }
  };
  const get = () => {
    if (!loaded) read();
    return value;
  };
  const tell = () => listeners.forEach((f) => f());
  const onStorage = (e: StorageEvent) => {
    if (e.key !== key) return;
    read();
    tell();
  };
  const subscribe = (f: () => void) => {
    if (!listeners.size) window.addEventListener("storage", onStorage);
    listeners.add(f);
    return () => {
      listeners.delete(f);
      if (!listeners.size) window.removeEventListener("storage", onStorage);
    };
  };
  return {
    get,
    set(change: (v: T) => T) {
      value = change(get());
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* Keep going in memory. */
      }
      tell();
    },
    use: () => useSyncExternalStore(subscribe, get, () => initial),
  };
}

type CodeProfile = {
  language: Language;
  solved: SolvedDays;
  /** Keyed "<slug>.<language>", so switching language loses nothing. */
  drafts: Record<string, string>;
};
export const codeProfile = stored<CodeProfile>(
  "lyff.code.v1",
  { language: "python", solved: {}, drafts: {} },
  (v) => !!v.solved && !!v.drafts && ["python", "cpp", "java"].includes(v.language),
);

const streak = stored<Streak>(
  "lyff.streak.v1",
  NO_STREAK,
  (v) => Number.isInteger(v.current) && Number.isInteger(v.best) && Array.isArray(v.counted),
);
export const useStreak = streak.use;
/** Count one marked submission. Returns the streak before and after it. */
export function countSubmission(id: string, passed: boolean) {
  const before = streak.get().current;
  streak.set((s) => afterSubmit(s, id, passed));
  return { before, after: streak.get().current };
}

const never = () => () => {};
/** False on the server and the first paint, when saved progress is not known yet. */
export const useMounted = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
