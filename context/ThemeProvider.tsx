"use client";

import {
  createContext,
  Dispatch,
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";

type ThemeContextType = {
  isDark: boolean;
  setIsDark: Dispatch<SetStateAction<boolean>>;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

const THEME_CHANGE_EVENT = "theme-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

function getSnapshot(): boolean {
  try {
    const storedIsDark = localStorage.getItem("isDark");
    return storedIsDark !== null ? Boolean(JSON.parse(storedIsDark)) : false;
  } catch {
    return false;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setIsDark: Dispatch<SetStateAction<boolean>> = useCallback((value) => {
    const next = typeof value === "function" ? value(getSnapshot()) : value;
    localStorage.setItem("isDark", JSON.stringify(next));
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  useEffect(() => {
    const dashboard = document.getElementById("dashboard");
    if (dashboard) {
      dashboard.setAttribute("data-theme", isDark ? "dark" : "light");
    }
  }, [isDark]);

  const data = {
    isDark,
    setIsDark,
  };

  return <ThemeContext value={data}>{children}</ThemeContext>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }

  return context;
}
