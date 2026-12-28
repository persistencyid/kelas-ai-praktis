"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

type StorageKind = "local" | "session";

function getStorage(kind: StorageKind): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function useBrowserStorage<T>(
  key: string,
  defaultValue: T,
  kind: StorageKind = "local"
): [T, (updater: T | ((prev: T) => T)) => void, () => void] {
  const eventName = `browser-storage:${kind}:${key}`;

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === "undefined") return () => {};
      const handleStorage = (e: StorageEvent) => {
        if (e.key === null || e.key === key) {
          onStoreChange();
        }
      };
      window.addEventListener("storage", handleStorage);
      window.addEventListener(eventName, onStoreChange);
      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(eventName, onStoreChange);
      };
    },
    [eventName, key]
  );

  const getSnapshot = useCallback((): string | null => {
    const store = getStorage(kind);
    if (!store) return null;
    try {
      return store.getItem(key);
    } catch {
      return null;
    }
  }, [key, kind]);

  const getServerSnapshot = useCallback((): string | null => null, []);

  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const value = useMemo<T>(() => {
    if (raw === null) return defaultValue;
    try {
      const parsed = JSON.parse(raw);
      if (
        typeof defaultValue === "object" &&
        defaultValue !== null &&
        !Array.isArray(defaultValue) &&
        typeof parsed === "object" &&
        parsed !== null &&
        !Array.isArray(parsed)
      ) {
        return { ...defaultValue, ...parsed } as T;
      }
      return parsed as T;
    } catch {
      return defaultValue;
    }
  }, [raw, defaultValue]);

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const store = getStorage(kind);
      if (!store) return;
      try {
        const currentRaw = store.getItem(key);
        let currentVal = defaultValue;
        if (currentRaw !== null) {
          try {
            const parsed = JSON.parse(currentRaw);
            if (
              typeof defaultValue === "object" &&
              defaultValue !== null &&
              !Array.isArray(defaultValue) &&
              typeof parsed === "object" &&
              parsed !== null &&
              !Array.isArray(parsed)
            ) {
              currentVal = { ...defaultValue, ...parsed } as T;
            } else {
              currentVal = parsed as T;
            }
          } catch {
            currentVal = defaultValue;
          }
        }
        const nextVal =
          typeof updater === "function"
            ? (updater as (prev: T) => T)(currentVal)
            : updater;
        store.setItem(key, JSON.stringify(nextVal));
        window.dispatchEvent(new Event(eventName));
      } catch {
        // ignore storage quota errors
      }
    },
    [defaultValue, eventName, key, kind]
  );

  const removeValue = useCallback(() => {
    const store = getStorage(kind);
    if (!store) return;
    try {
      store.removeItem(key);
      window.dispatchEvent(new Event(eventName));
    } catch {
      // ignore
    }
  }, [eventName, key, kind]);

  return [value, setValue, removeValue];
}
