"use client";

import { useSyncExternalStore } from "react";
import type { Answer, Answers } from "@/lib/booking";

/**
 * The half-filled consultation form, kept in sessionStorage so a refresh does
 * not lose it. It holds health answers, so it is never put in localStorage:
 * closing the tab clears it, and nothing is sent anywhere.
 */
export type Draft = { step: number; answers: Answers };
const KEY = "be-booking";
const EMPTY: Draft = { step: 0, answers: {} };

let cache: { raw: string | null; draft: Draft } = { raw: null, draft: EMPTY };
const listeners = new Set<() => void>();

function read(): Draft {
  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(KEY);
  } catch {
    return cache.draft;
  }
  if (raw === cache.raw) return cache.draft;
  let draft = EMPTY;
  try {
    const parsed = raw ? (JSON.parse(raw) as Partial<Draft>) : EMPTY;
    draft = { step: Number.isInteger(parsed.step) ? parsed.step! : 0, answers: parsed.answers && typeof parsed.answers === "object" ? parsed.answers : {} };
  } catch {
    draft = EMPTY;
  }
  cache = { raw, draft };
  return draft;
}

function write(draft: Draft) {
  let raw: string | null = JSON.stringify(draft);
  try {
    sessionStorage.setItem(KEY, raw);
  } catch {
    raw = cache.raw; // private mode or full: keep it in memory for this visit
  }
  cache = { raw, draft };
  listeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

export const useDraft = (): Draft => useSyncExternalStore(subscribe, read, () => EMPTY);
export const getDraft = read;

export const setAnswer = (id: string, answer: Answer) => {
  const { step, answers } = read();
  write({ step, answers: { ...answers, [id]: answer } });
};
export const setStep = (step: number) => write({ ...read(), step });
export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* nothing stored */
  }
  cache = { raw: null, draft: EMPTY };
  listeners.forEach((l) => l());
}
