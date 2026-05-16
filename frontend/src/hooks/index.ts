"use client";

import { useEffect, useRef, useState } from "react";
import { debounce } from "@/lib/utils";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export function useDebouncedCallback<T extends (...args: unknown[]) => void>(
  fn: T,
  delay = 300
) {
  const fnRef = useRef(fn);
  fnRef.current = fn;
  return useRef(debounce((...args: unknown[]) => fnRef.current(...args), delay)).current;
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== "undefined") {
        localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue] as const;
}

export function useKeyboard(
  key: string,
  callback: (e: KeyboardEvent) => void,
  deps: unknown[] = []
) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const parts = key.toLowerCase().split("+");
      const modCtrl = parts.includes("ctrl") || parts.includes("cmd");
      const modShift = parts.includes("shift");
      const modAlt = parts.includes("alt");
      const mainKey = parts[parts.length - 1];

      const isCtrl = modCtrl ? (e.ctrlKey || e.metaKey) : true;
      const isShift = modShift ? e.shiftKey : !e.shiftKey || true;
      const isAlt = modAlt ? e.altKey : true;
      const isKey = e.key.toLowerCase() === mainKey;

      if (isCtrl && isShift && isAlt && isKey) {
        e.preventDefault();
        callback(e);
      }
    };

    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export function useClickOutside<T extends HTMLElement>(
  callback: () => void
) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        callback();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [callback]);

  return ref;
}

export function useAutoSave(
  content: string,
  onSave: (content: string) => Promise<void>,
  delay = 3000
) {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!content) return;

    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      setIsSaving(true);
      try {
        await onSave(content);
        setLastSaved(new Date());
      } finally {
        setIsSaving(false);
      }
    }, delay);

    return () => clearTimeout(timerRef.current);
  }, [content, delay]); // eslint-disable-line react-hooks/exhaustive-deps

  return { isSaving, lastSaved };
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    setMatches(media.matches);
    const listener = (e: MediaQueryListEvent) => setMatches(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [query]);

  return matches;
}

export function useIsMobile() {
  return useMediaQuery("(max-width: 768px)");
}

export function useTypingAnimation(
  text: string,
  speed = 20,
  enabled = true
) {
  const [displayed, setDisplayed] = useState("");
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setDisplayed(text);
      setIsDone(true);
      return;
    }

    setDisplayed("");
    setIsDone(false);
    let i = 0;

    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        setIsDone(true);
        clearInterval(timer);
      }
    }, speed);

    return () => clearInterval(timer);
  }, [text, speed, enabled]);

  return { displayed, isDone };
}
