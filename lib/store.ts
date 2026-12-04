"use client";

import { useSyncExternalStore } from "react";

export interface PersistentStore<T extends string> {
  get: () => T;
  getServer: () => T;
  set: (value: T) => void;
  subscribe: (listener: () => void) => () => void;
}

/**
 * Tiny localStorage-backed store usable with useSyncExternalStore.
 * The server (and the first hydration pass) always sees `fallback`.
 */
export function createPersistentStore<T extends string>(
  key: string,
  fallback: T,
  valid: readonly T[],
  detect?: () => T | undefined,
): PersistentStore<T> {
  let value: T | null = null;
  const listeners = new Set<() => void>();

  const read = (): T => {
    if (value === null) {
      let stored: string | null = null;
      try {
        stored = window.localStorage.getItem(key);
      } catch {
        stored = null;
      }
      value =
        stored && (valid as readonly string[]).includes(stored)
          ? (stored as T)
          : (detect?.() ?? fallback);
    }
    return value;
  };

  return {
    get: read,
    getServer: () => fallback,
    set(next) {
      value = next;
      try {
        window.localStorage.setItem(key, next);
      } catch {
        /* storage may be disabled */
      }
      listeners.forEach((l) => l());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function useStore<T extends string>(store: PersistentStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}

const noopSubscribe = () => () => {};

/** true only after hydration on the client */
export function useMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function readJSON<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota / disabled storage */
  }
}
