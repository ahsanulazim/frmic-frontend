"use client";

import {
  createContext,
  Dispatch,
  SetStateAction,
  useContext,
  useEffect,
  useState,
} from "react";

type ThemeContextType = {
  isDark: boolean;
  setIsDark: Dispatch<SetStateAction<boolean>>;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const storedIsDark = localStorage.getItem("isDark");
      return storedIsDark !== null ? JSON.parse(storedIsDark) : false;
    }
    return false;
  });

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
